exports.getDailyAttendance = async (req, res) => {
  try {
    const pool   = await getPool();
    const date   = req.query.date   || new Date().toISOString().slice(0, 10);
    const deptId = parseInt(req.query.deptId, 10) || null;
    const status = req.query.status || null;
    const page   = Math.max(1, parseInt(req.query.page,  10) || 1);
    const limit  = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const offset = (page - 1) * limit;

    const request = pool.request()
      .input('attDate', sql.Date,    date)
      .input('deptId',  sql.Int,     deptId)
      .input('status',  sql.NVarChar(20), status)
      .input('offset',  sql.Int,     offset)
      .input('limit',   sql.Int,     limit);

    // Count query
    const countResult = await request.query(`
      SELECT COUNT(*) AS total
      FROM att_daily         ad
      INNER JOIN emp_master  e  ON e.emp_id      = ad.emp_id
      LEFT JOIN mst_departments d  ON d.dept_id      = e.dept_id
      WHERE ad.att_date = @attDate
        AND (@deptId IS NULL OR e.dept_id = @deptId)
        AND (@status  IS NULL OR ad.att_status = @status)
    `);

    const total = countResult.recordset[0].total;

    const dataResult = await request.query(`
        SELECT
          ad.att_id as id,
          ad.att_date,
          ad.att_status as status,
          ad.punch_in,
          ad.punch_out,
          ad.worked_mins,
          ad.ot_mins,
          ad.late_mins,
          ad.is_regularized,
          e.emp_id,
          e.emp_code,
          e.full_name,
          d.dept_id,
          d.dept_name,
          s.shift_name,
          s.in_time  AS shift_start,
          s.out_time    AS shift_end
        FROM att_daily         ad
        INNER JOIN emp_master  e ON e.emp_id = ad.emp_id
        LEFT JOIN mst_departments d ON d.dept_id = e.dept_id
        LEFT JOIN mst_shifts s ON s.shift_id = e.shift_id
        WHERE ad.att_date = @attDate
          AND (@deptId IS NULL OR e.dept_id = @deptId)
          AND (@status IS NULL OR ad.att_status = @status)
        ORDER BY e.full_name
        OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
      `);

    const mappedData = dataResult.recordset.map(row => {
        const pIn = row.punch_in ? row.punch_in.toISOString().substr(11,5) : null;
        const pOut = row.punch_out ? row.punch_out.toISOString().substr(11,5) : null;
        return {
            ...row,
            punch_in: pIn,
            punch_out: pOut
        };
    });

    res.json({
      success: true,
      data: mappedData,
      pagination: { total, page, limit }
    });
  } catch (err) {
    console.error('getDailyAttendance err:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
