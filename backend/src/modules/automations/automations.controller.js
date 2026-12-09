// HTTP handlers of /api/hr/automations (HR only): read the request, call automations.service, send the answer.
import * as automationsService from './automations.service.js';

// GET /   the on/off switches
export async function getSettings(req, res) {
  try {
    const settings = await automationsService.getSettings();
    res.json({ success: true, settings });
  } catch (error) {
    console.error('Error fetching automation settings:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch automation settings' });
  }
}

// POST /   { birthdayWishes, confirmationLetters }
export async function saveSettings(req, res) {
  try {
    const { birthdayWishes, confirmationLetters } = req.body;
    await automationsService.saveSettings(birthdayWishes, confirmationLetters);
    res.json({ success: true, message: 'Settings saved successfully' });
  } catch (error) {
    console.error('Error saving automation settings:', error);
    res.status(500).json({ success: false, message: 'Failed to save automation settings' });
  }
}

// POST /run-birthdays
export async function runBirthdays(req, res) {
  try {
    const employees = await automationsService.runBirthdays();
    res.json({ success: true, count: employees.length, employees });
  } catch (error) {
    console.error('Error running birthdays:', error);
    res.status(500).json({ success: false, message: 'Failed to run birthdays' });
  }
}

// POST /run-confirmations
export async function runConfirmations(req, res) {
  try {
    const employees = await automationsService.runConfirmations();
    res.json({ success: true, count: employees.length, employees });
  } catch (error) {
    console.error('Error running confirmations:', error);
    res.status(500).json({ success: false, message: 'Failed to run confirmations' });
  }
}
