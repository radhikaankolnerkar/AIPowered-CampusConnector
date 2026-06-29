import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { TableSkeleton, ListSkeleton, CardSkeleton } from '../components/Skeletons';
import {
  Calendar as CalendarIcon,
  CheckCircle,
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Upload,
  BarChart,
  FileCheck,
  Search,
  Sparkles,
  Ticket,
  Vote,
  Bookmark,
  CalendarRange,
  PlusCircle,
  X,
  FileText
} from 'lucide-react';

interface TabProps {
  currentTab: string;
}

// MODULE 3: TIMETABLE TAB
const TimetableModule: React.FC = () => {
  const { user } = useAuth();
    const [timetable, setTimetable] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [showUpload, setShowUpload] = useState(false);
    const [batch, setBatch] = useState('2024-2028');
    const [semester, setSemester] = useState(user?.semester || 6);
    const [slotsInput, setSlotsInput] = useState('');

    const fetchTimetable = async () => {
      try {
        setLoading(true);
        const res = await api.get('/academic/timetable/my', {
          params: { batch, semester }
        });
        setTimetable(res.data.timetable);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      fetchTimetable();
    }, [batch, semester]);

    const handleUpload = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        // Parse input slots from JSON
        const parsedSlots = JSON.parse(slotsInput);
        await api.post('/academic/timetable/upload', {
          department: user!.department,
          batch,
          semester,
          slots: parsedSlots
        });
        alert('Timetable uploaded successfully!');
        setShowUpload(false);
        fetchTimetable();
      } catch (err: any) {
        alert('Invalid JSON input format. Ensure it is a valid slots array.');
      }
    };

    return (
      <div className="glass-card p-6 rounded-3xl border space-y-6">
        <div className="flex justify-between items-center border-b pb-4">
          <div>
            <h2 className="text-base font-extrabold">College Timetable</h2>
            <p className="text-[10px] text-slate-400">Class schedules for Department: {user!.department}</p>
          </div>
          {(user!.role === 'faculty' || user!.role === 'admin') && (
            <button
              onClick={() => setShowUpload(true)}
              className="flex items-center space-x-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all active:scale-95"
            >
              <Upload className="h-4 w-4" />
              <span>Update Timetable</span>
            </button>
          )}
        </div>

        {/* Timetable filter panel */}
        <div className="flex flex-wrap items-center gap-4 bg-slate-500/5 p-3 rounded-2xl">
          <div className="flex items-center space-x-2 text-xs">
            <span className="font-bold text-slate-400 uppercase text-[9px]">Select Batch:</span>
            <select
              value={batch}
              onChange={(e) => setBatch(e.target.value)}
              className="px-3 py-1 bg-transparent border border-slate-700/50 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-bold"
            >
              <option value="2024-2028" className="bg-lightBg dark:bg-darkBg">2024-2028</option>
              <option value="2023-2027" className="bg-lightBg dark:bg-darkBg">2023-2027</option>
              <option value="2022-2026" className="bg-lightBg dark:bg-darkBg">2022-2026</option>
              <option value="2025-2029" className="bg-lightBg dark:bg-darkBg">2025-2029</option>
            </select>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <span className="font-bold text-slate-400 uppercase text-[9px]">Select Semester:</span>
            <select
              value={semester}
              onChange={(e) => setSemester(Number(e.target.value))}
              className="px-3 py-1 bg-transparent border border-slate-700/50 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-bold"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={sem} className="bg-lightBg dark:bg-darkBg">Semester {sem}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <TableSkeleton />
        ) : !timetable ? (
          <div className="text-center py-20 text-xs text-slate-400">No timetable schedule has been published for your batch yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b text-slate-400">
                  <th className="py-3 px-4 font-extrabold uppercase">Day</th>
                  <th className="py-3 px-4 font-extrabold uppercase">Subject</th>
                  <th className="py-3 px-4 font-extrabold uppercase">Faculty</th>
                  <th className="py-3 px-4 font-extrabold uppercase">Time Slot</th>
                  <th className="py-3 px-4 font-extrabold uppercase">Room</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {timetable.slots.map((slot: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-100/30 dark:hover:bg-slate-800/10">
                    <td className="py-3 px-4 font-bold text-indigo-500">{slot.day}</td>
                    <td className="py-3 px-4 font-bold">{slot.subject}</td>
                    <td className="py-3 px-4 text-slate-400">{slot.faculty}</td>
                    <td className="py-3 px-4 font-medium">{slot.startTime} - {slot.endTime}</td>
                    <td className="py-3 px-4"><span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-semibold text-[10px]">Room {slot.room}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showUpload && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <form onSubmit={handleUpload} className="glass-card w-full max-w-md rounded-3xl p-6 border shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-bold text-xs uppercase text-slate-400">Upload Timetable JSON</h3>
                <button type="button" onClick={() => setShowUpload(false)}><X className="h-4 w-4" /></button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Batch</label>
                  <input type="text" value={batch} onChange={(e) => setBatch(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Semester</label>
                  <input type="number" value={semester} onChange={(e) => setSemester(Number(e.target.value))} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Slots Array JSON</label>
                <textarea
                  rows={6}
                  required
                  placeholder='[{"day":"Monday","subject":"DBMS","faculty":"Dr. Smith","startTime":"09:00","endTime":"10:00","room":"402"}]'
                  value={slotsInput}
                  onChange={(e) => setSlotsInput(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-xs font-mono bg-transparent"
                />
              </div>

              <button type="submit" className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-lg active:scale-95 transition-all">
                Publish Timetable
              </button>
            </form>
          </div>
        )}
      </div>
    );
};

// MODULE 4: ASSIGNMENTS TAB
const AssignmentsModule: React.FC = () => {
  const { user } = useAuth();
    const [assignments, setAssignments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [selectedAssignment, setSelectedAssignment] = useState<any | null>(null);
    const [submissions, setSubmissions] = useState<any[]>([]);

    // Creation Form
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [subject, setSubject] = useState('');
    const [batch, setBatch] = useState('2024-2028');
    const [deadline, setDeadline] = useState('');
    const [maxMarks, setMaxMarks] = useState(100);

    // Student Submit Form
    const [fileUrl, setFileUrl] = useState('');
    const [subText, setSubText] = useState('');

    // Faculty grading form
    const [marksAwarded, setMarksAwarded] = useState<number>(0);
    const [feedback, setFeedback] = useState('');

    const fetchAssignments = async () => {
      try {
        setLoading(true);
        const res = await api.get('/assignments');
        setAssignments(res.data.assignments || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      fetchAssignments();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        await api.post('/assignments', {
          title,
          description,
          department: user!.department,
          subject,
          batch,
          deadline,
          maxMarks
        });
        alert('Assignment posted successfully!');
        setShowCreate(false);
        fetchAssignments();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Error posting assignment');
      }
    };

    const handleStudentSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        await api.post('/assignments/submit', {
          assignmentId: selectedAssignment._id,
          fileUrl,
          submissionText: subText
        });
        alert('Assignment submitted successfully!');
        setSelectedAssignment(null);
        fetchAssignments();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Error submitting');
      }
    };

    const loadSubmissions = async (assignment: any) => {
      setSelectedAssignment(assignment);
      try {
        const res = await api.get(`/assignments/${assignment._id}/submissions`);
        setSubmissions(res.data.submissions || []);
      } catch (err) {
        console.error(err);
      }
    };

    const handleGrade = async (subId: string) => {
      try {
        await api.post('/assignments/grade', {
          submissionId: subId,
          marksAwarded,
          feedback
        });
        alert('Submissions graded successfully!');
        setMarksAwarded(0);
        setFeedback('');
        loadSubmissions(selectedAssignment);
      } catch (err: any) {
        alert(err.response?.data?.message || 'Error grading');
      }
    };

    return (
      <div className="glass-card p-6 rounded-3xl border space-y-6">
        <div className="flex justify-between items-center border-b pb-4">
          <div>
            <h2 className="text-base font-extrabold">Assignments</h2>
            <p className="text-[10px] text-slate-400">Track and manage course deliverables</p>
          </div>
          {user!.role === 'faculty' && (
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center space-x-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all active:scale-95"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Create Assignment</span>
            </button>
          )}
        </div>

        {loading ? (
          <ListSkeleton />
        ) : assignments.length === 0 ? (
          <div className="text-center py-20 text-xs text-slate-400">No active assignments posted yet.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {assignments.map((a) => (
              <div key={a._id} className="p-5 border rounded-2xl bg-white dark:bg-slate-900 hover:border-indigo-500/20 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-500 rounded text-[9px] font-bold uppercase">{a.subject}</span>
                    <span className="text-[9px] text-slate-400 font-bold">Due: {new Date(a.deadline).toLocaleDateString()}</span>
                  </div>
                  <h3 className="font-extrabold text-sm mt-2">{a.title}</h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-3 leading-relaxed">{a.description}</p>
                </div>

                <div className="border-t pt-4 mt-4 flex justify-between items-center text-xs">
                  {user!.role === 'student' ? (
                    a.submission ? (
                      <span className="text-[10px] text-emerald-500 font-bold flex items-center space-x-1">
                        <CheckCircle className="h-4 w-4" />
                        <span>Submitted {a.submission.marksAwarded !== undefined ? `(Graded: ${a.submission.marksAwarded}/${a.maxMarks})` : '(Pending Grade)'}</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => setSelectedAssignment(a)}
                        className="px-4 py-1 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700"
                      >
                        Submit Now
                      </button>
                    )
                  ) : (
                    <button
                      onClick={() => loadSubmissions(a)}
                      className="text-indigo-500 font-bold hover:underline"
                    >
                      View Submissions & Grade
                    </button>
                  )}
                  <span className="text-[10px] text-slate-400 font-medium">Max Marks: {a.maxMarks}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal - Create Assignment */}
        {showCreate && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <form onSubmit={handleCreate} className="glass-card w-full max-w-md rounded-3xl p-6 border shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-bold text-xs uppercase text-slate-400">Create Assignment</h3>
                <button type="button" onClick={() => setShowCreate(false)}><X className="h-4 w-4" /></button>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Title</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Description</label>
                <textarea rows={3} required value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Subject</label>
                  <input type="text" required value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Batch Target</label>
                  <input type="text" required value={batch} onChange={(e) => setBatch(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Deadline</label>
                  <input type="datetime-local" required value={deadline} onChange={(e) => setDeadline(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Max Marks</label>
                  <input type="number" required value={maxMarks} onChange={(e) => setMaxMarks(Number(e.target.value))} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
                </div>
              </div>

              <button type="submit" className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-lg active:scale-95 transition-all">
                Publish Assignment
              </button>
            </form>
          </div>
        )}

        {/* Modal - Student Submit / Faculty Grade */}
        {selectedAssignment && user!.role === 'student' && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <form onSubmit={handleStudentSubmit} className="glass-card w-full max-w-md rounded-3xl p-6 border shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-bold text-xs uppercase text-slate-400">Submit: {selectedAssignment.title}</h3>
                <button type="button" onClick={() => setSelectedAssignment(null)}><X className="h-4 w-4" /></button>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Submission Answer Text (Optional)</label>
                <textarea rows={3} value={subText} onChange={(e) => setSubText(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Submission PDF URL</label>
                <input type="url" required placeholder="https://drive.google.com/..." value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <button type="submit" className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-lg active:scale-95 transition-all">
                Submit File
              </button>
            </form>
          </div>
        )}

        {selectedAssignment && (user!.role === 'faculty' || user!.role === 'admin') && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-xl rounded-3xl p-6 border shadow-2xl flex flex-col max-h-[80vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b pb-2 mb-4">
                <h3 className="font-bold text-xs uppercase text-slate-400">Submissions: {selectedAssignment.title}</h3>
                <button type="button" onClick={() => setSelectedAssignment(null)}><X className="h-4 w-4" /></button>
              </div>

              <div className="space-y-4 flex-1">
                {submissions.length === 0 ? (
                  <div className="text-center py-10 text-xs text-slate-400">No submissions uploaded yet.</div>
                ) : (
                  submissions.map((sub) => (
                    <div key={sub._id} className="p-4 border rounded-2xl bg-slate-50 dark:bg-slate-800/10 text-xs space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-bold">{sub.studentId?.name}</span>
                        {sub.isLate && <span className="px-2 py-0.5 bg-rose-500/10 text-rose-500 rounded text-[8px] font-bold">LATE</span>}
                      </div>

                      {sub.submissionText && <p className="text-slate-400">{sub.submissionText}</p>}
                      <a href={sub.fileUrl} target="_blank" rel="noreferrer" className="text-indigo-500 hover:underline block font-semibold">View Submission File</a>

                      {sub.marksAwarded !== undefined ? (
                        <div className="pt-2 border-t font-bold text-emerald-500">Graded: {sub.marksAwarded} / {selectedAssignment.maxMarks}</div>
                      ) : (
                        <div className="pt-2 border-t grid grid-cols-3 gap-2 items-center">
                          <input type="number" placeholder="Marks" onChange={(e) => setMarksAwarded(Number(e.target.value))} className="px-2 py-1 border rounded-lg bg-transparent text-xs" />
                          <input type="text" placeholder="Feedback" onChange={(e) => setFeedback(e.target.value)} className="px-2 py-1 border rounded-lg bg-transparent text-xs" />
                          <button onClick={() => handleGrade(sub._id)} className="px-3 py-1 bg-indigo-600 text-white rounded-lg font-bold text-[10px]">Grade</button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
};

// MODULE 5: ATTENDANCE TAB
const AttendanceModule: React.FC = () => {
  const { user } = useAuth();
    const [attData, setAttData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Faculty marker state
    const [studentsList, setStudentsList] = useState<any[]>([]);
    const [selectedSub, setSelectedSub] = useState('');
    const [markedStatuses, setMarkedStatuses] = useState<{ [id: string]: 'present' | 'absent' | 'late' }>({});

    const fetchAttendance = async () => {
      try {
        setLoading(true);
        if (user!.role === 'student') {
          const res = await api.get('/academic/attendance/my');
          setAttData(res.data);
        } else {
          // Load students to mark attendance
          const usersRes = await api.get('/auth/login'); // simple placeholder to load users or mock loading student list
          // For demo, we retrieve users but filter out student role
          const sampleStudents = [
            { id: '1', name: 'John Doe', rollNumber: 'CS2301' },
            { id: '2', name: 'Sarah Connor', rollNumber: 'CS2302' },
            { id: '3', name: 'James Smith', rollNumber: 'CS2303' }
          ];
          setStudentsList(sampleStudents);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      fetchAttendance();
    }, []);

    const submitAttendanceSheet = async (studentId: string, status: 'present' | 'absent' | 'late') => {
      if (!selectedSub) {
        alert('Please choose a subject first');
        return;
      }
      try {
        await api.post('/academic/attendance/mark', {
          studentId,
          subject: selectedSub,
          status
        });
        setMarkedStatuses(prev => ({ ...prev, [studentId]: status }));
      } catch (err: any) {
        alert(err.response?.data?.message || 'Error marking attendance');
      }
    };

    return (
      <div className="glass-card p-6 rounded-3xl border space-y-6">
        <div className="border-b pb-4">
          <h2 className="text-base font-extrabold">Attendance Portal</h2>
          <p className="text-[10px] text-slate-400">View and log student classroom participation logs</p>
        </div>

        {loading ? (
          <TableSkeleton />
        ) : user!.role === 'student' ? (
          <div className="space-y-6">
            {/* KPI display */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 border rounded-2xl bg-white dark:bg-slate-900 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Attendance Rate</span>
                <h2 className="text-3xl font-black mt-2 text-indigo-500">{attData.percentage}%</h2>
              </div>
              <div className="p-5 border rounded-2xl bg-white dark:bg-slate-900 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Classes Present</span>
                <h2 className="text-3xl font-black mt-2">{attData.present} / {attData.total}</h2>
              </div>
              <div className="p-5 border rounded-2xl bg-white dark:bg-slate-900 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">AI Predictor Advice</span>
                {attData.percentage >= 75 ? (
                  <div className="mt-2">
                    <h4 className="text-sm font-extrabold text-emerald-500">You can miss {attData.classesCanMiss} classes</h4>
                    <p className="text-[10px] text-slate-400 mt-1">while staying above 75% thresholds</p>
                  </div>
                ) : (
                  <div className="mt-2">
                    <h4 className="text-sm font-extrabold text-rose-500">Must attend {attData.classesMustAttend} classes</h4>
                    <p className="text-[10px] text-slate-400 mt-1">to recover above 75% thresholds</p>
                  </div>
                )}
              </div>
            </div>

            {/* Logs list */}
            <div>
              <h3 className="font-bold text-xs uppercase text-slate-400 tracking-wider mb-4">Historical Logs</h3>
              <div className="border rounded-2xl overflow-hidden text-xs bg-white dark:bg-slate-900">
                {attData.records.length === 0 ? (
                  <div className="text-center py-10 text-slate-400">No attendance history logged.</div>
                ) : (
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 dark:bg-slate-800">
                      <tr>
                        <th className="py-2.5 px-4">Date</th>
                        <th className="py-2.5 px-4">Subject</th>
                        <th className="py-2.5 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {attData.records.map((r: any, idx: number) => (
                        <tr key={idx}>
                          <td className="py-2.5 px-4">{new Date(r.date).toLocaleDateString()}</td>
                          <td className="py-2.5 px-4 font-bold">{r.subject}</td>
                          <td className="py-2.5 px-4">
                            <span className={`px-2 py-0.5 rounded font-bold text-[9px] uppercase ${
                              r.status === 'present' ? 'bg-emerald-500/10 text-emerald-500' :
                              r.status === 'late' ? 'bg-amber-500/10 text-amber-500' : 'bg-rose-500/10 text-rose-500'
                            }`}>{r.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-1 max-w-xs">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Select Active Subject</label>
              <input
                type="text"
                placeholder="e.g. DBMS, OS, DSA"
                value={selectedSub}
                onChange={(e) => setSelectedSub(e.target.value)}
                className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent"
              />
            </div>

            <div className="border rounded-2xl overflow-hidden bg-white dark:bg-slate-900 text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-800">
                  <tr>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Roll Number</th>
                    <th className="py-3 px-4">Action Panel</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {studentsList.map((stu) => (
                    <tr key={stu.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                      <td className="py-3 px-4 font-bold">{stu.name}</td>
                      <td className="py-3 px-4 text-slate-400">{stu.rollNumber}</td>
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          {['present', 'absent', 'late'].map((st) => (
                            <button
                              key={st}
                              onClick={() => submitAttendanceSheet(stu.id, st as any)}
                              className={`px-3 py-1 rounded-lg text-[9px] font-bold uppercase transition-all ${
                                markedStatuses[stu.id] === st
                                  ? st === 'present' ? 'bg-emerald-600 text-white' :
                                    st === 'late' ? 'bg-amber-600 text-white' : 'bg-rose-600 text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
};

// MODULE 6: NOTICE BOARD
const NoticesModule: React.FC = () => {
  const { user } = useAuth();
    const [notices, setNotices] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [selectedNotice, setSelectedNotice] = useState<any | null>(null);

    // Form attributes
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [generateSummary, setGenerateSummary] = useState(true);
    const [transLanguages, setTransLanguages] = useState<string[]>([]);
    const [activeTranslation, setActiveTranslation] = useState('original');

    const fetchNotices = async () => {
      try {
        setLoading(true);
        const res = await api.get('/notices');
        setNotices(res.data.notices || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      fetchNotices();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        await api.post('/notices', {
          title,
          content,
          generateSummary,
          translateLanguages: transLanguages
        });
        alert('Notice posted and translated via AI!');
        setShowCreate(false);
        setTitle('');
        setContent('');
        setTransLanguages([]);
        fetchNotices();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Error posting notice');
      }
    };

    const handleOpenNotice = (notice: any) => {
      setSelectedNotice(notice);
      setActiveTranslation('original');
    };

    return (
      <div className="glass-card p-6 rounded-3xl border space-y-6">
        <div className="flex justify-between items-center border-b pb-4">
          <div>
            <h2 className="text-base font-extrabold">Notice Board</h2>
            <p className="text-[10px] text-slate-400">View official college declarations</p>
          </div>
          {(user!.role === 'faculty' || user!.role === 'admin') && (
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center space-x-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all active:scale-95"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Create Announcement</span>
            </button>
          )}
        </div>

        {loading ? (
          <ListSkeleton />
        ) : notices.length === 0 ? (
          <div className="text-center py-20 text-xs text-slate-400">No notifications published on the board.</div>
        ) : (
          <div className="space-y-4">
            {notices.map((n) => (
              <div
                key={n._id}
                onClick={() => handleOpenNotice(n)}
                className="p-5 border rounded-2xl bg-white dark:bg-slate-900/50 hover:border-indigo-500/25 hover:shadow transition-all cursor-pointer space-y-2 relative"
              >
                <div className="flex justify-between items-start">
                  <h3 className="font-extrabold text-sm">{n.title}</h3>
                  <span className="text-[9px] text-slate-400 font-bold">{new Date(n.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{n.content}</p>
                {n.aiSummary && (
                  <div className="pt-2 flex items-center space-x-1 text-[10px] text-indigo-500 font-bold">
                    <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                    <span>Has AI Summary</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Modal - Create Notice */}
        {showCreate && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <form onSubmit={handleCreate} className="glass-card w-full max-w-md rounded-3xl p-6 border shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-bold text-xs uppercase text-slate-400">Upload Notice</h3>
                <button type="button" onClick={() => setShowCreate(false)}><X className="h-4 w-4" /></button>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Notice Title</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Content</label>
                <textarea rows={4} required value={content} onChange={(e) => setContent(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <div className="flex items-center space-x-2">
                <input type="checkbox" id="genSum" checked={generateSummary} onChange={(e) => setGenerateSummary(e.target.checked)} />
                <label htmlFor="genSum" className="text-xs font-semibold text-slate-300 select-none">Generate AI Summary and Bullet points</label>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 block">AI Translation Languages</label>
                <div className="flex gap-2 flex-wrap">
                  {['es', 'hi', 'fr'].map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setTransLanguages(prev => prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang])}
                      className={`px-3 py-1 rounded-lg text-[9px] font-bold uppercase transition-all ${
                        transLanguages.includes(lang) ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      {lang === 'es' ? 'Spanish' : lang === 'hi' ? 'Hindi' : 'French'}
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-lg active:scale-95 transition-all">
                Publish Notice Board
              </button>
            </form>
          </div>
        )}

        {/* Modal - Notice Detail with AI Translations */}
        {selectedNotice && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-xl rounded-3xl p-6 border shadow-2xl flex flex-col justify-between max-h-[85vh]">
              <div className="flex justify-between items-center border-b pb-2 mb-4">
                <h3 className="font-bold text-xs uppercase text-slate-400">Notice Announcement</h3>
                <button type="button" onClick={() => setSelectedNotice(null)}><X className="h-4 w-4" /></button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                <div>
                  <h2 className="text-base font-black">{selectedNotice.title}</h2>
                  <span className="text-[9px] text-slate-400 font-bold block mt-1">{new Date(selectedNotice.createdAt).toLocaleDateString()}</span>
                </div>

                {/* Translation Tabs selector */}
                <div className="flex items-center space-x-2 border-b pb-2">
                  <button
                    onClick={() => setActiveTranslation('original')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${activeTranslation === 'original' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:underline'}`}
                  >
                    Original Text
                  </button>
                  {selectedNotice.translations && Object.keys(selectedNotice.translations).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setActiveTranslation(lang)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize ${activeTranslation === lang ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:underline'}`}
                    >
                      {lang === 'es' ? 'Spanish' : lang === 'hi' ? 'Hindi' : 'French'}
                    </button>
                  ))}
                </div>

                {/* Body Text */}
                <div className="text-xs text-slate-600 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border">
                  {activeTranslation === 'original' ? (
                    <p>{selectedNotice.content}</p>
                  ) : (
                    <p>{selectedNotice.translations[activeTranslation] || 'Translation pending...'}</p>
                  )}
                </div>

                {/* AI Summary Section */}
                {selectedNotice.aiSummary && (
                  <div className="p-4 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 space-y-2">
                    <h4 className="font-extrabold text-[10px] uppercase tracking-wide text-indigo-500 flex items-center space-x-1.5">
                      <Sparkles className="h-4 w-4 animate-pulse" />
                      <span>AI Notice Co-Pilot Summary</span>
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-indigo-200/90 leading-relaxed font-medium whitespace-pre-line">
                      {selectedNotice.aiSummary}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
};

// MODULE 7: EVENTS TAB
const EventsModule: React.FC = () => {
  const { user } = useAuth();
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    
    // Creation Form
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [type, setType] = useState<'hackathon' | 'seminar' | 'workshop' | 'sports' | 'festival'>('hackathon');
    const [date, setDate] = useState('');
    const [location, setLocation] = useState('');
    const [organizer, setOrganizer] = useState('');

    // Ticket State
    const [activeTicketToken, setActiveTicketToken] = useState<string | null>(null);

    const fetchEvents = async () => {
      try {
        setLoading(true);
        const res = await api.get('/general/events');
        setEvents(res.data.events || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      fetchEvents();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        await api.post('/general/events', { title, description, type, date, location, organizer });
        alert('Event created successfully!');
        setShowCreate(false);
        fetchEvents();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Error posting event');
      }
    };

    const registerEvent = async (eventId: string) => {
      try {
        const res = await api.post('/general/events/register', { eventId });
        alert('Registered successfully for the event!');
        setActiveTicketToken(res.data.qrCodeText);
        fetchEvents();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Failed to register');
      }
    };

    return (
      <div className="glass-card p-6 rounded-3xl border space-y-6">
        <div className="flex justify-between items-center border-b pb-4">
          <div>
            <h2 className="text-base font-extrabold">Campus Events</h2>
            <p className="text-[10px] text-slate-400">Discover hackathons, seminars, and fests</p>
          </div>
          {(user!.role === 'faculty' || user!.role === 'admin') && (
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center space-x-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all active:scale-95"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Create Event</span>
            </button>
          )}
        </div>

        {loading ? (
          <ListSkeleton />
        ) : events.length === 0 ? (
          <div className="text-center py-20 text-xs text-slate-400">No upcoming events scheduled. Check back soon!</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((e) => (
              <div key={e._id} className="p-5 border rounded-2xl bg-white dark:bg-slate-900/50 hover:border-indigo-500/25 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-500 rounded text-[9px] font-bold uppercase">{e.type}</span>
                    <span className="text-[9px] text-slate-400 font-bold">{new Date(e.date).toLocaleDateString()}</span>
                  </div>
                  <h3 className="font-extrabold text-sm mt-2">{e.title}</h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-3 leading-relaxed">{e.description}</p>
                  
                  <div className="mt-3 grid grid-cols-2 gap-2 text-[10px] text-slate-400">
                    <div>📍 {e.location}</div>
                    <div>👤 Organized: {e.organizer}</div>
                  </div>
                </div>

                <div className="border-t pt-4 mt-4 flex justify-between items-center">
                  {user!.role === 'student' ? (
                    e.isRegistered ? (
                      <button
                        onClick={() => setActiveTicketToken(`TICKET-${e._id}-${user!.id}`)}
                        className="flex items-center space-x-1.5 px-4 py-1 bg-emerald-600 text-white rounded-lg text-xs font-bold"
                      >
                        <Ticket className="h-4 w-4" />
                        <span>View Ticket</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => registerEvent(e._id)}
                        className="px-4 py-1 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700"
                      >
                        Register
                      </button>
                    )
                  ) : (
                    <span className="text-xs font-bold text-slate-400">{e.registrationsCount} Registered</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal - Create Event */}
        {showCreate && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <form onSubmit={handleCreate} className="glass-card w-full max-w-md rounded-3xl p-6 border shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-bold text-xs uppercase text-slate-400">Create Campus Event</h3>
                <button type="button" onClick={() => setShowCreate(false)}><X className="h-4 w-4" /></button>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Event Title</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Description</label>
                <textarea rows={3} required value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Event Type</label>
                  <select value={type} onChange={(e: any) => setType(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-slate-900">
                    <option value="hackathon">Hackathon</option>
                    <option value="seminar">Seminar</option>
                    <option value="workshop">Workshop</option>
                    <option value="sports">Sports</option>
                    <option value="festival">Festival</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Schedule Date</label>
                  <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Venue Location</label>
                  <input type="text" required value={location} onChange={(e) => setLocation(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Organizer Committee</label>
                  <input type="text" required value={organizer} onChange={(e) => setOrganizer(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
                </div>
              </div>

              <button type="submit" className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-lg active:scale-95 transition-all">
                Publish Event
              </button>
            </form>
          </div>
        )}

        {/* Modal - Render Ticket QR code text */}
        {activeTicketToken && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-sm rounded-3xl p-6 border shadow-2xl text-center space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-bold text-xs uppercase text-slate-400">QR Admission Pass</h3>
                <button type="button" onClick={() => setActiveTicketToken(null)}><X className="h-4 w-4" /></button>
              </div>

              {/* Render Simulated QR grid */}
              <div className="mx-auto w-40 h-40 bg-white border p-3 rounded-2xl flex items-center justify-center relative shadow-inner">
                {/* Simulated QR blocks grid */}
                <div className="grid grid-cols-4 gap-1.5 w-full h-full opacity-80">
                  {[...Array(16)].map((_, i) => (
                    <div key={i} className={`rounded ${i % 3 === 0 || i % 4 === 1 ? 'bg-indigo-950' : 'bg-slate-200'}`}></div>
                  ))}
                </div>
              </div>

              <div className="text-xs">
                <span className="font-bold block uppercase text-indigo-500 text-[10px] tracking-wider mb-1">Ticket Entry Code</span>
                <code className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-[10px] rounded-xl text-slate-600 dark:text-slate-300 font-mono select-all">
                  {activeTicketToken}
                </code>
              </div>
            </div>
          </div>
        )}
      </div>
    );
};

// MODULE 8: NOTES LIBRARY TAB
const NotesModule: React.FC = () => {
  const { user } = useAuth();
    const [notes, setNotes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showUpload, setShowUpload] = useState(false);
    const [recommendMsg, setRecommendMsg] = useState('');

    // Form inputs
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [fileUrl, setFileUrl] = useState('');
    const [fileType, setFileType] = useState<'pdf' | 'ppt' | 'doc' | 'video'>('pdf');
    const [subject, setSubject] = useState('');

    const fetchNotes = async () => {
      try {
        setLoading(true);
        const res = await api.get('/notes', { params: { search } });
        setNotes(res.data.notes || []);

        const recommendRes = await api.get('/notes/recommended');
        setRecommendMsg(recommendRes.data.aiRecommendationMessage || '');
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      fetchNotes();
    }, []);

    const handleUpload = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        await api.post('/notes', {
          title,
          description,
          fileUrl,
          fileType,
          department: user!.department,
          subject
        });
        alert('Notes added to library successfully!');
        setShowUpload(false);
        fetchNotes();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Error uploading notes');
      }
    };

    const handleRate = async (noteId: string, rating: number) => {
      try {
        await api.post('/notes/rate', { noteId, rating });
        alert('Notes rated!');
        fetchNotes();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Failed to rate');
      }
    };

    return (
      <div className="glass-card p-6 rounded-3xl border space-y-6">
        <div className="flex justify-between items-center border-b pb-4">
          <div>
            <h2 className="text-base font-extrabold">Notes & Resource Library</h2>
            <p className="text-[10px] text-slate-400">Browse shared research docs, papers and notes</p>
          </div>
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center space-x-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all active:scale-95"
          >
            <Upload className="h-4 w-4" />
            <span>Upload Notes</span>
          </button>
        </div>

        {/* AI Recommendations panel */}
        {recommendMsg && (
          <div className="p-4 bg-indigo-500/5 rounded-2xl border border-indigo-500/15 flex items-center space-x-3">
            <Sparkles className="h-5 w-5 text-indigo-500 animate-pulse" />
            <div className="text-xs">
              <span className="font-extrabold uppercase text-indigo-500 text-[10px] tracking-wide block">AI Library Co-Pilot Suggests</span>
              <span className="text-slate-600 dark:text-slate-300 font-medium">{recommendMsg}</span>
            </div>
          </div>
        )}

        {/* Search */}
        <form onSubmit={(e) => { e.preventDefault(); fetchNotes(); }} className="relative w-80">
          <input
            type="text"
            placeholder="Search notes by subject or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 bg-transparent text-xs"
          />
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
        </form>

        {loading ? (
          <ListSkeleton />
        ) : notes.length === 0 ? (
          <div className="text-center py-20 text-xs text-slate-400">No resource materials matching search found.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {notes.map((note) => (
              <div key={note._id} className="p-5 border rounded-2xl bg-white dark:bg-slate-900/50 hover:border-indigo-500/25 transition-all flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex justify-between items-start">
                    <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-bold text-[9px] uppercase">{note.fileType}</span>
                    <span className="text-[10px] font-bold text-indigo-500">#{note.subject}</span>
                  </div>
                  <h3 className="font-extrabold text-sm mt-3">{note.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed mt-1">{note.description}</p>
                </div>

                <div className="border-t pt-3 flex justify-between items-center text-xs">
                  <a href={note.fileUrl} target="_blank" rel="noreferrer" className="text-indigo-500 hover:underline font-bold text-[10px] uppercase">Download</a>
                  {/* Quick Stars rating */}
                  <div className="flex items-center space-x-1">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        onClick={() => handleRate(note._id, val)}
                        className={`text-sm ${val <= (note.averageRating || 0) ? 'text-amber-500' : 'text-slate-300 hover:text-amber-400'}`}
                      >
                        ★
                      </button>
                    ))}
                    <span className="text-[10px] text-slate-400 ml-1 font-bold">({note.ratingsCount || 0})</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal - Upload */}
        {showUpload && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <form onSubmit={handleUpload} className="glass-card w-full max-w-md rounded-3xl p-6 border shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-bold text-xs uppercase text-slate-400">Upload Notes PDF/PPT</h3>
                <button type="button" onClick={() => setShowUpload(false)}><X className="h-4 w-4" /></button>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Note Title</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Description</label>
                <textarea rows={2} required value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Subject</label>
                  <input type="text" required placeholder="e.g. DBMS" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">File Format</label>
                  <select value={fileType} onChange={(e: any) => setFileType(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-slate-900">
                    <option value="pdf">PDF File</option>
                    <option value="ppt">PowerPoint PPT</option>
                    <option value="doc">Word Document</option>
                    <option value="video">MP4 Lecture Video</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Resource URL Link</label>
                <input type="url" required placeholder="https://..." value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <button type="submit" className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-lg active:scale-95 transition-all">
                Publish Resources
              </button>
            </form>
          </div>
        )}
      </div>
    );
};

// MODULE 9: PLACEMENTS TAB & AI RESUME/INTERVIEW PRACTICE
const PlacementsModule: React.FC = () => {
  const { user } = useAuth();
    const [activeSubTab, setActiveSubTab] = useState<'jobs' | 'ats' | 'mock'>('jobs');
    const [jobs, setJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);

    // Job Creation Form
    const [company, setCompany] = useState('');
    const [role, setRole] = useState('');
    const [description, setDescription] = useState('');
    const [eligibilityCGPA, setEligibilityCGPA] = useState(6.0);
    const [packageLPA, setPackageLPA] = useState(8);
    const [deadline, setDeadline] = useState('');

    // Resume Scan State
    const [resumeText, setResumeText] = useState('');
    const [scanning, setScanning] = useState(false);
    const [atsReport, setAtsReport] = useState<any>(null);

    // Mock Interview State
    const [targetRole, setTargetRole] = useState('Full Stack Software Engineer');
    const [interviewing, setInterviewing] = useState(false);
    const [mockId, setMockId] = useState('');
    const [currentQuestion, setCurrentQuestion] = useState('');
    const [answerText, setAnswerText] = useState('');
    const [lastEval, setLastEval] = useState<any>(null);
    const [mockTranscript, setMockTranscript] = useState<any[]>([]);

    const fetchJobs = async () => {
      try {
        setLoading(true);
        const res = await api.get('/placements/jobs');
        setJobs(res.data.jobs || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      if (activeSubTab === 'jobs') {
        fetchJobs();
      }
    }, [activeSubTab]);

    const handleCreateJob = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        await api.post('/placements/jobs', { company, role, description, eligibilityCGPA, packageLPA, deadline });
        alert('Placement job posted!');
        setShowCreate(false);
        fetchJobs();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Error posting job');
      }
    };

    const handleApply = async (jobId: string) => {
      try {
        await api.post('/placements/jobs/register', { jobId });
        alert('Application registered successfully!');
        fetchJobs();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Failed to apply');
      }
    };

    const handleScanResume = async () => {
      if (!resumeText.trim()) return;
      try {
        setScanning(true);
        const res = await api.post('/placements/resume/check', { resumeText });
        setAtsReport(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setScanning(false);
      }
    };

    const handleStartMock = async () => {
      try {
        setInterviewing(true);
        setMockTranscript([]);
        setLastEval(null);
        const res = await api.post('/placements/mock-interview/start', { role: targetRole });
        setMockId(res.data.mockId);
        setCurrentQuestion(res.data.question);
      } catch (err) {
        console.error(err);
      }
    };

    const handleSubmitAnswer = async () => {
      if (!answerText.trim()) return;
      try {
        const res = await api.post('/placements/mock-interview/submit', {
          mockId,
          question: currentQuestion,
          answer: answerText
        });
        
        setAnswerText('');
        if (res.data.isFinished) {
          setLastEval({
            isFinished: true,
            score: res.data.score,
            feedback: res.data.feedback,
            transcript: res.data.transcript
          });
          setInterviewing(false);
        } else {
          setLastEval({
            score: res.data.score,
            feedback: res.data.feedback
          });
          setCurrentQuestion(res.data.nextQuestion);
        }
      } catch (err) {
        console.error(err);
      }
    };

    return (
      <div className="glass-card p-6 rounded-3xl border space-y-6">
        {/* Header Tabs */}
        <div className="flex justify-between items-center border-b pb-4">
          <div className="flex space-x-2">
            {[
              { id: 'jobs', label: 'Job Board', icon: Briefcase },
              { id: 'ats', label: 'AI Resume Checker', icon: FileCheck },
              { id: 'mock', label: 'AI Mock Interview', icon: Sparkles }
            ].map((sub) => (
              <button
                key={sub.id}
                onClick={() => setActiveSubTab(sub.id as any)}
                className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeSubTab === sub.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
                }`}
              >
                <sub.icon className="h-4 w-4" />
                <span>{sub.label}</span>
              </button>
            ))}
          </div>
          {activeSubTab === 'jobs' && user!.role === 'admin' && (
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center space-x-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all active:scale-95"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Post Placement Drive</span>
            </button>
          )}
        </div>

        {/* JOB BOARD */}
        {activeSubTab === 'jobs' && (
          loading ? (
            <ListSkeleton />
          ) : jobs.length === 0 ? (
            <div className="text-center py-20 text-xs text-slate-400">No active placement drives scheduled.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {jobs.map((job) => {
                const isApplied = job.registeredStudents.includes(user!.id);
                return (
                  <div key={job._id} className="p-5 border rounded-2xl bg-white dark:bg-slate-900/50 hover:border-indigo-500/25 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h3 className="font-extrabold text-sm">{job.company}</h3>
                        <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-500 rounded-full font-bold text-[9px]">{job.packageLPA} LPA</span>
                      </div>
                      <h4 className="text-xs font-semibold text-slate-500 mt-1">{job.role}</h4>
                      <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">{job.description}</p>
                      
                      <div className="mt-3 text-[10px] text-slate-400 grid grid-cols-2 gap-2">
                        <div>🎓 Min CGPA: {job.eligibilityCGPA}</div>
                        <div>📅 Deadline: {new Date(job.deadline).toLocaleDateString()}</div>
                      </div>
                    </div>

                    <div className="border-t pt-4 mt-4 flex justify-between items-center text-xs">
                      {user!.role === 'student' ? (
                        isApplied ? (
                          <span className="text-[10px] text-emerald-500 font-bold flex items-center space-x-1">
                            <CheckCircle className="h-4 w-4" />
                            <span>Applied</span>
                          </span>
                        ) : (
                          <button
                            onClick={() => handleApply(job._id)}
                            className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 active:scale-95 transition-all text-[10px]"
                          >
                            Apply Now
                          </button>
                        )
                      ) : (
                        <span className="text-[10px] text-slate-400 font-bold">{job.registeredStudents.length} Applicants</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}

        {/* AI RESUME ATS CHECKER */}
        {activeSubTab === 'ats' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 block">Resume Text Content</label>
                <textarea
                  rows={10}
                  placeholder="Paste your resume Markdown, text, or skills profile description..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  className="w-full p-4 border rounded-2xl text-xs bg-transparent focus:ring-2 focus:ring-indigo-500 focus:outline-none leading-relaxed font-mono"
                />
              </div>
              <button
                onClick={handleScanResume}
                disabled={scanning}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-600/40 text-white font-bold rounded-xl text-xs shadow-lg flex items-center justify-center space-x-2 active:scale-95 transition-all"
              >
                {scanning ? <span>AI Analyzing...</span> : <><Sparkles className="h-4 w-4" /><span>Scan ATS Score</span></>}
              </button>
            </div>

            <div className="glass-panel p-6 rounded-2xl border flex flex-col justify-center">
              {atsReport ? (
                <div className="space-y-4">
                  <div className="text-center">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">ATS Match Score</span>
                    <h2 className={`text-5xl font-black mt-2 ${atsReport.score >= 80 ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {atsReport.score}%
                    </h2>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">AI Evaluation</h4>
                      <p className="text-xs mt-1 text-slate-600 dark:text-slate-300 leading-relaxed font-medium">{atsReport.feedback}</p>
                    </div>

                    <div className="border-t pt-3 space-y-2">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Actionable suggestions</h4>
                      <ul className="space-y-1.5">
                        {atsReport.suggestions.map((s: string, idx: number) => (
                          <li key={idx} className="text-xs text-slate-400 leading-relaxed flex items-start space-x-2">
                            <span className="text-indigo-500 font-bold mt-0.5">•</span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-20 text-slate-400 space-y-2">
                  <FileText className="h-10 w-1/12 mx-auto text-slate-400" />
                  <h4 className="font-bold text-sm">Resume ATS Evaluator</h4>
                  <p className="text-[10px] max-w-xs mx-auto">Paste your resume content on the left panel to scan keywords alignment.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* AI MOCK INTERVIEW */}
        {activeSubTab === 'mock' && (
          <div className="space-y-6">
            {!interviewing ? (
              <div className="glass-panel p-6 rounded-2xl max-w-md mx-auto text-center space-y-4">
                <Sparkles className="h-8 w-8 text-indigo-500 mx-auto animate-pulse" />
                <div>
                  <h3 className="font-bold text-sm">AI Interview Simulation Panel</h3>
                  <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                    Choose your target career role. AIPowered CampusConnector will ask 3 technical questions, evaluate your inputs, and scores overall performance.
                  </p>
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Target Role</label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="w-full px-4 py-2 border rounded-xl text-xs bg-transparent focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <button
                  onClick={handleStartMock}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-lg active:scale-95 transition-all"
                >
                  Start Practice Session
                </button>

                {lastEval?.isFinished && (
                  <div className="border-t pt-4 text-left space-y-3 text-xs">
                    <h4 className="font-extrabold uppercase text-slate-400 text-[10px]">Session Results Score: {lastEval.score}/10</h4>
                    <p className="text-slate-400 leading-relaxed font-medium">{lastEval.feedback}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="glass-panel p-6 rounded-2xl max-w-xl mx-auto space-y-4 border border-indigo-500/25">
                <div className="flex justify-between items-center border-b pb-2">
                  <span className="text-[10px] text-indigo-500 font-extrabold uppercase tracking-wide">Live Mock Interview</span>
                  <span className="text-[10px] text-slate-400 font-bold">Progress: 1/3</span>
                </div>

                <div className="p-4 bg-indigo-500/5 rounded-xl border border-indigo-500/10">
                  <h4 className="font-extrabold text-xs text-indigo-500 uppercase tracking-wide mb-1">AI Panel Question</h4>
                  <p className="text-xs text-slate-800 dark:text-indigo-200/90 font-medium leading-relaxed">{currentQuestion}</p>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Your Technical Response</label>
                  <textarea
                    rows={4}
                    placeholder="Write your explanation answer here..."
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    className="w-full p-4 border rounded-xl text-xs bg-transparent focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="flex justify-between items-center pt-2">
                  {lastEval && (
                    <span className="text-[10px] text-indigo-500 font-bold">Last Answer Score: {lastEval.score}/10</span>
                  )}
                  <button
                    onClick={handleSubmitAnswer}
                    className="ml-auto px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-md shadow-indigo-600/10 active:scale-95 transition-all"
                  >
                    Submit Response
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modal - Create Job */}
        {showCreate && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <form onSubmit={handleCreateJob} className="glass-card w-full max-w-md rounded-3xl p-6 border shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-bold text-xs uppercase text-slate-400">Post Placement Opening</h3>
                <button type="button" onClick={() => setShowCreate(false)}><X className="h-4 w-4" /></button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Company Name</label>
                  <input type="text" required value={company} onChange={(e) => setCompany(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Target Role</label>
                  <input type="text" required value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Description</label>
                <textarea rows={3} required value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Min CGPA</label>
                  <input type="number" step="0.1" required value={eligibilityCGPA} onChange={(e) => setEligibilityCGPA(Number(e.target.value))} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Package (LPA)</label>
                  <input type="number" required value={packageLPA} onChange={(e) => setPackageLPA(Number(e.target.value))} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Deadline</label>
                  <input type="date" required value={deadline} onChange={(e) => setDeadline(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
                </div>
              </div>

              <button type="submit" className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-lg active:scale-95 transition-all">
                Publish Opening
              </button>
            </form>
          </div>
        )}
      </div>
    );
};

// MODULE 10: LOST & FOUND TAB
const LostFoundModule: React.FC = () => {
  const { user } = useAuth();
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showReport, setShowReport] = useState(false);

    // Form inputs
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState<'lost' | 'found'>('lost');
    const [locationSeen, setLocationSeen] = useState('');
    const [contactEmail, setContactEmail] = useState(user!.email);

    const fetchItems = async () => {
      try {
        setLoading(true);
        const res = await api.get('/general/lostfound');
        setItems(res.data.items || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      fetchItems();
    }, []);

    const handleReport = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        await api.post('/general/lostfound', { title, description, status, locationSeen, contactEmail });
        alert('Item reported successfully!');
        setShowReport(false);
        fetchItems();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Error reporting item');
      }
    };

    const markClaimed = async (itemId: string) => {
      try {
        await api.post(`/general/lostfound/${itemId}/claim`);
        alert('Item status updated to claimed.');
        fetchItems();
      } catch (err) {
        console.error(err);
      }
    };

    return (
      <div className="glass-card p-6 rounded-3xl border space-y-6">
        <div className="flex justify-between items-center border-b pb-4">
          <div>
            <h2 className="text-base font-extrabold">Lost & Found Hub</h2>
            <p className="text-[10px] text-slate-400">Report or claim lost personal properties</p>
          </div>
          <button
            onClick={() => setShowReport(true)}
            className="flex items-center space-x-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all active:scale-95"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Report Item</span>
          </button>
        </div>

        {loading ? (
          <ListSkeleton />
        ) : items.length === 0 ? (
          <div className="text-center py-20 text-xs text-slate-400">No lost or found items logged.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {items.map((item) => (
              <div key={item._id} className="p-5 border rounded-2xl bg-white dark:bg-slate-900/50 hover:border-indigo-500/25 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex justify-between items-start">
                    <span className={`px-2 py-0.5 rounded font-extrabold text-[9px] uppercase ${
                      item.status === 'lost' ? 'bg-rose-500/10 text-rose-500' :
                      item.status === 'found' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                    }`}>{item.status}</span>
                    <span className="text-[9px] text-slate-400 font-bold">{new Date(item.createdAt).toLocaleDateString()}</span>
                  </div>

                  <h3 className="font-extrabold text-sm mt-3">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-3 mt-1">{item.description}</p>
                  
                  <div className="mt-3 text-[10px] text-slate-400">📍 Area: {item.locationSeen}</div>
                  <div className="mt-1 text-[10px] text-slate-400">✉ Contact: {item.contactEmail}</div>
                </div>

                {item.status !== 'claimed' && item.reportedBy?._id === user!.id && (
                  <button
                    onClick={() => markClaimed(item._id)}
                    className="w-full py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-lg text-[10px] uppercase border"
                  >
                    Mark Claimed
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Modal - Report Form */}
        {showReport && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <form onSubmit={handleReport} className="glass-card w-full max-w-md rounded-3xl p-6 border shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-bold text-xs uppercase text-slate-400">Report Lost/Found Item</h3>
                <button type="button" onClick={() => setShowReport(false)}><X className="h-4 w-4" /></button>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Item Title</label>
                <input type="text" required placeholder="e.g. Blue water bottle, keys" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Description</label>
                <textarea rows={3} required placeholder="Detail description including brand or design..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Report Status</label>
                  <select value={status} onChange={(e: any) => setStatus(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-slate-900">
                    <option value="lost">I Lost This Item</option>
                    <option value="found">I Found This Item</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">Location Seen</label>
                  <input type="text" required placeholder="e.g. Canteen block C" value={locationSeen} onChange={(e) => setLocationSeen(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Contact Email</label>
                <input type="email" required value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <button type="submit" className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-lg active:scale-95 transition-all">
                Publish Report
              </button>
            </form>
          </div>
        )}
      </div>
    );
};

// MODULE 11: POLL SYSTEM TAB
const PollsModule: React.FC = () => {
  const { user } = useAuth();
    const [polls, setPolls] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);

    // Form inputs
    const [question, setQuestion] = useState('');
    const [optsText, setOptsText] = useState('');
    const [durationHours, setDurationHours] = useState(24);

    const fetchPolls = async () => {
      try {
        setLoading(true);
        const res = await api.get('/general/polls');
        setPolls(res.data.polls || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      fetchPolls();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        const optionArray = optsText.split(',').map(o => o.trim()).filter(Boolean);
        await api.post('/general/polls', { question, options: optionArray, durationHours });
        alert('Poll posted successfully!');
        setShowCreate(false);
        setQuestion('');
        setOptsText('');
        fetchPolls();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Error creating poll');
      }
    };

    const castVote = async (pollId: string, optionIndex: number) => {
      try {
        await api.post('/general/polls/vote', { pollId, optionIndex });
        alert('Vote cast successfully!');
        fetchPolls();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Vote failed');
      }
    };

    return (
      <div className="glass-card p-6 rounded-3xl border space-y-6">
        <div className="flex justify-between items-center border-b pb-4">
          <div>
            <h2 className="text-base font-extrabold">Active Campus Polls</h2>
            <p className="text-[10px] text-slate-400">Share your feedback on academic topics</p>
          </div>
          {(user!.role === 'faculty' || user!.role === 'admin') && (
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center space-x-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all active:scale-95"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Create Poll</span>
            </button>
          )}
        </div>

        {loading ? (
          <ListSkeleton />
        ) : polls.length === 0 ? (
          <div className="text-center py-20 text-xs text-slate-400">No active polls available.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {polls.map((p) => (
              <div key={p.id} className="p-5 border rounded-2xl bg-white dark:bg-slate-900/50 hover:border-indigo-500/25 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex justify-between items-start text-[10px] text-slate-400">
                    <span>{p.createdBy?.name || 'Faculty'}</span>
                    <span>{p.totalVotes} Votes</span>
                  </div>

                  <h3 className="font-extrabold text-sm mt-2">{p.question}</h3>
                  
                  {/* Options */}
                  <div className="space-y-2 mt-4">
                    {p.options.map((opt: any, idx: number) => {
                      const percent = p.totalVotes > 0 ? Math.round((opt.votesCount / p.totalVotes) * 100) : 0;
                      const hasVoted = p.userVotedOptionIndex === idx;
                      return (
                        <div key={idx} className="space-y-1 text-xs">
                          <button
                            disabled={p.userVotedOptionIndex !== -1 || p.isExpired}
                            onClick={() => castVote(p.id, idx)}
                            className={`w-full flex justify-between items-center p-2.5 rounded-xl border text-left transition-all ${
                              hasVoted
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                            }`}
                          >
                            <span>{opt.text}</span>
                            <span className="font-bold">{percent}%</span>
                          </button>
                          
                          {/* Progress bar */}
                          <div className="w-full bg-slate-100 dark:bg-slate-800/60 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${percent}%` }}></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal - Create */}
        {showCreate && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <form onSubmit={handleCreate} className="glass-card w-full max-w-md rounded-3xl p-6 border shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-bold text-xs uppercase text-slate-400">Create survey poll</h3>
                <button type="button" onClick={() => setShowCreate(false)}><X className="h-4 w-4" /></button>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Poll Question</label>
                <input type="text" required placeholder="What is the topic of the survey?" value={question} onChange={(e) => setQuestion(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Poll Options (comma separated)</label>
                <input type="text" required placeholder="Yes, No, Maybe" value={optsText} onChange={(e) => setOptsText(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Poll Duration (Hours)</label>
                <input type="number" required value={durationHours} onChange={(e) => setDurationHours(Number(e.target.value))} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-transparent" />
              </div>

              <button type="submit" className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-lg active:scale-95 transition-all">
                Publish Poll
              </button>
            </form>
          </div>
        )}
      </div>
    );
};

// MODULE 12: CALENDAR TAB
const CalendarModule: React.FC = () => {
  const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [eventsList, setEventsList] = useState<any[]>([]);

    useEffect(() => {
      // Mock loading calendar markers
      setEventsList([
        { date: '2026-07-02', title: 'Exam Form Submission Deadline', type: 'deadline' },
        { date: '2026-07-05', title: 'Hall Ticket Issuance', type: 'event' },
        { date: '2026-07-10', title: 'Semester Exams Start', type: 'exam' },
        { date: '2026-07-15', title: 'Independence Day Holiday', type: 'holiday' },
      ]);
    }, []);

    return (
      <div className="glass-card p-6 rounded-3xl border space-y-6">
        <div className="border-b pb-4">
          <h2 className="text-base font-extrabold">Academic Calendar</h2>
          <p className="text-[10px] text-slate-400">Holiday schedules, midterm exams and event logs</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Calendar Grid view */}
          <div className="md:col-span-2 border p-5 rounded-2xl bg-white dark:bg-slate-900/60">
            <h3 className="font-extrabold text-xs mb-4 flex items-center space-x-2 text-indigo-500">
              <CalendarRange className="h-4 w-4" />
              <span>July 2026</span>
            </h3>
            
            <div className="grid grid-cols-7 gap-3 text-center text-[10px] font-bold border-b pb-2">
              <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
            </div>
            
            <div className="grid grid-cols-7 gap-3 pt-3 text-[10px] font-semibold text-slate-400">
              {/* Padding for July starting on Wednesday */}
              <div></div><div></div><div></div>
              {[...Array(31)].map((_, i) => {
                const day = i + 1;
                const dateStr = `2026-07-${day < 10 ? '0' + day : day}`;
                const hasEvent = eventsList.some(e => e.date === dateStr);
                return (
                  <div key={i} className={`p-2 rounded-xl flex flex-col justify-between min-h-[40px] border ${
                    hasEvent ? 'bg-indigo-500/10 border-indigo-500/35 text-indigo-500 font-extrabold' : 'border-transparent'
                  }`}>
                    <span>{day}</span>
                    {hasEvent && <span className="h-1.5 w-1.5 bg-indigo-600 rounded-full mx-auto"></span>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* List panel */}
          <div className="space-y-4">
            <h3 className="font-extrabold text-xs uppercase text-slate-400 tracking-wider">Scheduled Events</h3>
            <div className="space-y-3">
              {eventsList.map((item, idx) => (
                <div key={idx} className="p-3 border rounded-xl bg-white dark:bg-slate-900/40 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold">{item.title}</span>
                    <span className={`px-2 py-0.5 rounded text-[8px] uppercase font-bold ${
                      item.type === 'deadline' ? 'bg-rose-500/15 text-rose-500' :
                      item.type === 'exam' ? 'bg-indigo-500/15 text-indigo-500' : 'bg-emerald-500/15 text-emerald-500'
                    }`}>{item.type}</span>
                  </div>
                  <span className="text-[9px] text-slate-400 block mt-1">{new Date(item.date).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
};

export const AcademicModules: React.FC<TabProps> = ({ currentTab }) => {
  switch (currentTab) {
    case 'timetable': return <TimetableModule />;
    case 'assignments': return <AssignmentsModule />;
    case 'attendance': return <AttendanceModule />;
    case 'notices': return <NoticesModule />;
    case 'events': return <EventsModule />;
    case 'notes': return <NotesModule />;
    case 'placements': return <PlacementsModule />;
    case 'lostfound': return <LostFoundModule />;
    case 'polls': return <PollsModule />;
    case 'calendar': return <CalendarModule />;
    default: return null;
  }
};
