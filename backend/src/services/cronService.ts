import { NotificationService } from './notificationService';
import User from '../models/User';
import { Assignment } from '../models/Assignment';
import { Timetable } from '../models/Academic';
import { AutomationLog } from '../models/AIAutomationModels';

// Cache helper to track cron jobs executions
const logJob = async (jobName: string, action: () => Promise<void>) => {
  const start = Date.now();
  try {
    await action();
    await new AutomationLog({
      jobName,
      status: 'success',
      executionTimeMs: Date.now() - start
    }).save();
  } catch (err: any) {
    console.error(`[CRON ERROR] ${jobName}:`, err);
    await new AutomationLog({
      jobName,
      status: 'failed',
      errorDetails: err.message,
      executionTimeMs: Date.now() - start
    }).save();
  }
};

export const initCronJobs = () => {
  console.log('[CRON SERVICE] Initializing scheduled automation tasks scheduler (Native Mode)...');

  // Trigger checks every minute
  setInterval(async () => {
    const now = new Date();
    const hrs = now.getHours();
    const mins = now.getMinutes();

    // 1. Daily job at 7 AM: Today's Timetable alert
    if (hrs === 7 && mins === 0) {
      await logJob('Today Timetable Alert', async () => {
        const students = await User.find({ role: 'student' });
        for (const student of students) {
          if (student.studentProfile) {
            const tt = await Timetable.findOne({ department: student.department, batch: student.studentProfile.batch });
            if (tt && student.phone) {
              const slotsStr = tt.slots.map(s => `${s.startTime}-${s.endTime}: ${s.subject} (${s.room})`).join('\n');
              await NotificationService.sendWhatsApp(
                student._id,
                student.phone,
                `Good Morning ${student.fullName}! ☀️\n\nHere is your classes schedule for today:\n${slotsStr || 'No scheduled classes.'}`
              );
            }
          }
        }
      });
    }

    // 2. Daily job at 6 PM: Upcoming Assignment reminders
    if (hrs === 18 && mins === 0) {
      await logJob('Assignment Reminder Alert', async () => {
        const students = await User.find({ role: 'student' });
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);

        for (const student of students) {
          if (student.studentProfile) {
            const assignments = await Assignment.find({
              department: student.department,
              batch: student.studentProfile.batch,
              deadline: { $lte: tomorrow }
            });

            if (assignments.length > 0) {
              const titles = assignments.map(a => a.title).join(', ');
              await NotificationService.createNotification({
                userId: student._id,
                title: 'Pending Assignment Alert',
                content: `You have assignments due tomorrow: ${titles}. Please submit before the deadline.`,
                type: 'warning',
                priority: 'high'
              });
            }
          }
        }
      });
    }

    // 3. Daily job at 8 PM: Tomorrow's Timetable preview
    if (hrs === 20 && mins === 0) {
      await logJob('Tomorrow Timetable Alert', async () => {
        const students = await User.find({ role: 'student' });
        for (const student of students) {
          if (student.studentProfile) {
            const tt = await Timetable.findOne({ department: student.department, batch: student.studentProfile.batch });
            if (tt && student.phone) {
              const slotsStr = tt.slots.map(s => `${s.startTime}-${s.endTime}: ${s.subject} (${s.room})`).join('\n');
              await NotificationService.sendWhatsApp(
                student._id,
                student.phone,
                `Good Evening ${student.fullName}! 👋\n\nTomorrow's Timetable Preview:\n${slotsStr || 'No scheduled classes for tomorrow.'}`
              );
            }
          }
        }
      });
    }
  }, 60000);
};
