/**
 * HR Controller
 * Handles helpdesk / ticketing endpoints for the HRMS backend.
 *
 * Routes (mounted at /api/hr/helpdesk):
 *   GET  /            – list all tickets (HR view)
 *   POST /            – raise a new ticket
 *   GET  /:id         – single ticket details
 *   PUT  /:id         – update ticket (reply, change status)
 */

const sql = require('mssql');
const db  = require('../config/db');

// ─── Table Bootstrap ──────────────────────────────────────────────────────────

/**
 * Ensures the hr_helpdesk table exists in the database.
 * Called lazily on first request; subsequent calls are no-ops because the
 * table already exists and the CREATE is guarded by IF NOT EXISTS logic.
 */
async function ensureHelpdeskTable(pool) {
  await pool.request().query(`
    IF NOT EXISTS (
      SELECT 1 FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_NAME = 'hr_helpdesk'
    )
    BEGIN
      CREATE TABLE hr_helpdesk (
        ticket_id    INT IDENTITY(1,1) PRIMARY KEY,
        emp_id       INT           NOT NULL,
        category     NVARCHAR(100) NOT NULL,   -- IT Issue | Salary Query | Leave Policy | HR Request | Other
        subject      NVARCHAR(255) NOT NULL,
        description  NVARCHAR(MAX) NULL,
        status       NVARCHAR(50)  NOT NULL DEFAULT 'Open',      -- Open | In Progress | Resolved | Closed
        priority     NVARCHAR(20)  NOT NULL DEFAULT 'Normal',    -- Low | Normal | High | Urgent
        assigned_to  INT           NULL,       -- HR emp_id
        reply_text   NVARCHAR(MAX) NULL,
        replied_by   INT           NULL,
        replied_at   DATETIME      NULL,
        resolved_at  DATETIME      NULL,
        created_at   DATETIME      NOT NULL DEFAULT GETDATE(),
        updated_at   DATETIME      NOT NULL DEFAULT GETDATE()
      );
    END
  `);
}

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * GET /api/hr/helpdesk
 * Returns all helpdesk tickets with employee details (HR view).
 *
 * Optional query filters:
 *   ?status=Open|In Progress|Resolved|Closed
 *   ?priority=Low|Normal|High|Urgent
 *   ?category=<string>
 *   ?emp_id=<int>
 */
exports.getHelpdeskTickets = async (req, res) => {
  try {
    const pool = await db.getPool();
    await ensureHelpdeskTable(pool);

    const { status, priority, category, emp_id } = req.query;

    const request = pool.request();

    // Build optional WHERE clauses
    const conditions = [];
    if (status) {
      request.input('status', sql.NVarChar(50), status);
      conditions.push('h.status = @status');
    }
    if (priority) {
      request.input('priority', sql.NVarChar(20), priority);
      conditions.push('h.priority = @priority');
    }
    if (category) {
      request.input('category', sql.NVarChar(100), category);
      conditions.push('h.category = @category');
    }
    if (emp_id) {
      request.input('emp_id', sql.Int, parseInt(emp_id, 10));
      conditions.push('h.emp_id = @emp_id');
    }

    const whereClause = conditions.length
      ? 'WHERE ' + conditions.join(' AND ')
      : '';

    const result = await request.query(`
      SELECT
        h.ticket_id,
        h.emp_id,
        e.full_name,
        e.emp_code,
        h.category,
        h.subject,
        h.description,
        h.status,
        h.priority,
        h.assigned_to,
        h.reply_text,
        h.replied_by,
        h.replied_at,
        h.resolved_at,
        h.created_at,
        h.updated_at
      FROM hr_helpdesk h
      LEFT JOIN emp_master e ON e.emp_id = h.emp_id
      ${whereClause}
      ORDER BY h.created_at DESC
    `);

    return res.json({
      success: true,
      data: result.recordset,
    });
  } catch (err) {
    console.error('[getHelpdeskTickets]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * GET /api/hr/helpdesk/:id
 * Returns a single ticket with full details.
 */
exports.getHelpdeskTicketById = async (req, res) => {
  try {
    const ticketId = parseInt(req.params.id, 10);
    if (!ticketId || isNaN(ticketId)) {
      return res.status(400).json({ success: false, message: 'Invalid ticket ID', data: null });
    }

    const pool = await db.getPool();
    await ensureHelpdeskTable(pool);

    const result = await pool.request()
      .input('ticketId', sql.Int, ticketId)
      .query(`
        SELECT
          h.ticket_id,
          h.emp_id,
          e.full_name,
          e.emp_code,
          h.category,
          h.subject,
          h.description,
          h.status,
          h.priority,
          h.assigned_to,
          hr_assignee.full_name  AS assigned_to_name,
          h.reply_text,
          h.replied_by,
          hr_replier.full_name   AS replied_by_name,
          h.replied_at,
          h.resolved_at,
          h.created_at,
          h.updated_at
        FROM hr_helpdesk h
        LEFT JOIN emp_master e            ON e.emp_id   = h.emp_id
        LEFT JOIN emp_master hr_assignee  ON hr_assignee.emp_id = h.assigned_to
        LEFT JOIN emp_master hr_replier   ON hr_replier.emp_id  = h.replied_by
        WHERE h.ticket_id = @ticketId
      `);

    if (!result.recordset.length) {
      return res.status(404).json({ success: false, message: 'Ticket not found', data: null });
    }

    return res.json({ success: true, data: result.recordset[0] });
  } catch (err) {
    console.error('[getHelpdeskTicketById]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * POST /api/hr/helpdesk
 * Raises a new helpdesk ticket.
 *
 * Body: { emp_id, category, subject, description?, priority? }
 */
exports.createTicket = async (req, res) => {
  try {
    const { emp_id, category, subject, description, priority } = req.body;

    // ── Validation ────────────────────────────────────────────────────────────
    if (!emp_id || !category || !subject) {
      return res.status(400).json({
        success: false,
        message: 'emp_id, category, and subject are required',
        data: null,
      });
    }

    const validCategories = ['IT Issue', 'Salary Query', 'Leave Policy', 'HR Request', 'Other'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `category must be one of: ${validCategories.join(', ')}`,
        data: null,
      });
    }

    const validPriorities = ['Low', 'Normal', 'High', 'Urgent'];
    const resolvedPriority = priority || 'Normal';
    if (!validPriorities.includes(resolvedPriority)) {
      return res.status(400).json({
        success: false,
        message: `priority must be one of: ${validPriorities.join(', ')}`,
        data: null,
      });
    }

    const pool = await db.getPool();
    await ensureHelpdeskTable(pool);

    const result = await pool.request()
      .input('emp_id',      sql.Int,           parseInt(emp_id, 10))
      .input('category',    sql.NVarChar(100), category)
      .input('subject',     sql.NVarChar(255), subject)
      .input('description', sql.NVarChar(sql.MAX), description || null)
      .input('priority',    sql.NVarChar(20),  resolvedPriority)
      .query(`
        INSERT INTO hr_helpdesk (emp_id, category, subject, description, priority)
        OUTPUT INSERTED.ticket_id, INSERTED.status, INSERTED.created_at
        VALUES (@emp_id, @category, @subject, @description, @priority)
      `);

    return res.status(201).json({
      success: true,
      message: 'Ticket raised successfully',
      data: result.recordset[0],
    });
  } catch (err) {
    console.error('[createTicket]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * PUT /api/hr/helpdesk/:id
 * Updates a ticket — HR can reply, change status, assign, or close.
 *
 * Body (all optional):
 *   { status, reply_text, replied_by, assigned_to, priority }
 *
 * - If status → 'Resolved', resolved_at is automatically set to NOW.
 * - If reply_text is provided, replied_at is set to NOW.
 */
exports.updateTicket = async (req, res) => {
  try {
    const ticketId = parseInt(req.params.id, 10);
    if (!ticketId || isNaN(ticketId)) {
      return res.status(400).json({ success: false, message: 'Invalid ticket ID', data: null });
    }

    const { status, reply_text, replied_by, assigned_to, priority } = req.body;

    // At least one updatable field must be provided
    if (!status && !reply_text && !replied_by && assigned_to === undefined && !priority) {
      return res.status(400).json({
        success: false,
        message: 'Nothing to update. Provide at least one of: status, reply_text, replied_by, assigned_to, priority',
        data: null,
      });
    }

    // ── Validate enum values if provided ──────────────────────────────────────
    if (status) {
      const validStatuses = ['Open', 'In Progress', 'Resolved', 'Closed'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `status must be one of: ${validStatuses.join(', ')}`,
          data: null,
        });
      }
    }
    if (priority) {
      const validPriorities = ['Low', 'Normal', 'High', 'Urgent'];
      if (!validPriorities.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: `priority must be one of: ${validPriorities.join(', ')}`,
          data: null,
        });
      }
    }

    const pool = await db.getPool();
    await ensureHelpdeskTable(pool);

    // ── Check ticket exists ───────────────────────────────────────────────────
    const existing = await pool.request()
      .input('ticketId', sql.Int, ticketId)
      .query('SELECT ticket_id, status FROM hr_helpdesk WHERE ticket_id = @ticketId');

    if (!existing.recordset.length) {
      return res.status(404).json({ success: false, message: 'Ticket not found', data: null });
    }

    // ── Build dynamic SET clause ──────────────────────────────────────────────
    const request  = pool.request().input('ticketId', sql.Int, ticketId);
    const setClauses = ['updated_at = GETDATE()'];

    if (status) {
      request.input('status', sql.NVarChar(50), status);
      setClauses.push('status = @status');

      // Auto-stamp resolved_at when ticket moves to Resolved
      if (status === 'Resolved') {
        setClauses.push('resolved_at = GETDATE()');
      }
    }
    if (priority) {
      request.input('priority', sql.NVarChar(20), priority);
      setClauses.push('priority = @priority');
    }
    if (reply_text) {
      request.input('reply_text', sql.NVarChar(sql.MAX), reply_text);
      setClauses.push('reply_text = @reply_text');
      setClauses.push('replied_at = GETDATE()');  // auto-stamp reply time
    }
    if (replied_by) {
      request.input('replied_by', sql.Int, parseInt(replied_by, 10));
      setClauses.push('replied_by = @replied_by');
    }
    if (assigned_to !== undefined) {
      request.input('assigned_to', sql.Int, assigned_to ? parseInt(assigned_to, 10) : null);
      setClauses.push('assigned_to = @assigned_to');
    }

    const result = await request.query(`
      UPDATE hr_helpdesk
      SET ${setClauses.join(', ')}
      OUTPUT
        INSERTED.ticket_id,
        INSERTED.status,
        INSERTED.priority,
        INSERTED.assigned_to,
        INSERTED.reply_text,
        INSERTED.replied_by,
        INSERTED.replied_at,
        INSERTED.resolved_at,
        INSERTED.updated_at
      WHERE ticket_id = @ticketId
    `);

    return res.json({
      success: true,
      message: 'Ticket updated successfully',
      data: result.recordset[0],
    });
  } catch (err) {
    console.error('[updateTicket]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};
