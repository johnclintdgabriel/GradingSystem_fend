<template>
  <div class="p-2 sm:p-4 bg-gray-100 min-h-screen">

    <div
      v-if="!selectedAssignment"
      class="bg-white p-4 sm:p-6 rounded-2xl shadow overflow-x-auto"
    >
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <h2 class="text-2xl font-bold">My Assigned Sections</h2>
      </div>

      <div class="overflow-x-auto">
        <table class="min-w-[1600px] w-full border-collapse border text-sm">
          <thead>
            <tr class="bg-gray-200">
              <th class="border px-4 py-3 whitespace-nowrap">Grade</th>
              <th class="border px-4 py-3 whitespace-nowrap">Section</th>
              <th class="border px-4 py-3 whitespace-nowrap">Subject</th>
              <th class="border px-4 py-3 whitespace-nowrap">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="assign in assignments"
              :key="assign.id"
              class="hover:bg-gray-50"
            >
              <td class="border px-4 py-3">{{ assign.grade_level }}</td>
              <td class="border px-4 py-3">{{ assign.section?.name }}</td>
              <td class="border px-4 py-3">{{ assign.subject?.name }}</td>
              <td class="border px-4 py-3">
                <button
                  @click="openGrade(assign)"
                  class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm w-full sm:w-auto"
                >
                  Open Grade Sheet
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else class="bg-white rounded-2xl shadow p-3 sm:p-5">
      <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
        <div class="flex items-center gap-3">
          <button
            @click="goBack"
            class="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
          >
            ← Back
          </button>
          <div>
            <h2 class="text-lg sm:text-xl font-bold">{{ selectedAssignment?.subject?.name }}</h2>
            <p class="text-sm text-gray-600">
              {{ selectedAssignment?.grade_level }} - {{ selectedAssignment?.section?.name }}
            </p>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row gap-3">
          <select v-model="selectedQuarter" @change="fetchSavedGrades" class="border px-3 py-2 rounded-lg">
            <option value="1st">1st Quarter</option>
            <option value="2nd">2nd Quarter</option>
            <option value="3rd">3rd Quarter</option>
            <option value="4th">4th Quarter</option>
          </select>

          <button
            @click="triggerFile"
            :disabled="loading"
            class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <span v-if="loading" class="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
            {{ loading ? 'Processing...' : 'Import Excel' }}
          </button>

          <input
            ref="fileInput"
            type="file"
            accept=".xlsx,.xls,.csv"
            class="hidden"
            @change="handleImport"
          />
        </div>
      </div>

      <div class="border border-black rounded-lg overflow-hidden mb-4">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 text-xs sm:text-sm font-bold">
          <div class="border-b lg:border-b-0 lg:border-r border-black p-3 text-center bg-gray-50">
            {{ selectedQuarter.toUpperCase() }} QUARTER
          </div>
          <div class="border-b lg:border-b-0 lg:border-r border-black p-3 text-center">
            GRADE & SECTION: {{ selectedAssignment?.grade_level }} {{ selectedAssignment?.section?.name }}
          </div>
          <div class="border-b lg:border-b-0 lg:border-r border-black p-3 text-center">
            TEACHER: {{ user?.username }}
          </div>
          <div class="p-3 text-center">
            SUBJECT: {{ selectedAssignment?.subject?.name }}
          </div>
        </div>
      </div>

      <div class="overflow-auto border rounded-lg max-h-[650px]">
        <table class="min-w-[1600px] w-full border-collapse text-xs sm:text-sm">
          <thead class="sticky top-0 bg-white z-10">
            <tr class="bg-gray-100">
              <th rowspan="3" class="border border-black px-3 py-2 min-w-[260px]">LEARNERS' NAMES</th>
              <th colspan="8" class="border border-black px-3 py-2 text-center">WRITTEN WORKS (30%)</th>
              <th colspan="8" class="border border-black px-3 py-2 text-center">PERFORMANCE TASKS (50%)</th>
              <th colspan="2" class="border border-black px-3 py-2 text-center">QUARTERLY ASSESSMENT (20%)</th>
              <th rowspan="3" class="border border-black px-3 py-2 min-w-[100px]">INITIAL</th>
              <th rowspan="3" class="border border-black px-3 py-2 min-w-[100px]">QUARTERLY</th>
            </tr>
            <tr></tr>
            <tr class="bg-gray-50">
              <th class="border border-black p-1">Q1</th>
              <th class="border border-black p-1">Q2</th>
              <th class="border border-black p-1">Q3</th>
              <th class="border border-black p-1">Q4</th>
              <th class="border border-black p-1">Q5</th>
              <th class="border border-black p-1">Q6</th>
              <th class="border border-black p-1 text-gray-500">Total</th>
              <th class="border border-black p-1 text-blue-600">WS</th>
              <th class="border border-black p-1">PT1</th>
              <th class="border border-black p-1">PT2</th>
              <th class="border border-black p-1">PT3</th>
              <th class="border border-black p-1">PT4</th>
              <th class="border border-black p-1">PT5</th>
              <th class="border border-black p-1">PT6</th>
              <th class="border border-black p-1 text-gray-500">Total</th>
              <th class="border border-black p-1 text-blue-600">WS</th>
              <th class="border border-black p-1">Exam</th>
              <th class="border border-black p-1 text-blue-600">WS</th>
            </tr>
            <tr class="bg-yellow-50 font-semibold text-center text-amber-800">
              <th class="border border-black p-1">Highest possible score</th>
              <th class="border border-black p-1">{{ highestScores.quiz1 }}</th>
              <th class="border border-black p-1">{{ highestScores.quiz2 }}</th>
              <th class="border border-black p-1">{{ highestScores.quiz3 }}</th>
              <th class="border border-black p-1">{{ highestScores.quiz4 }}</th>
              <th class="border border-black p-1">{{ highestScores.quiz5 }}</th>
              <th class="border border-black p-1">{{ highestScores.quiz6 }}</th>
              <th class="border border-black p-1 bg-yellow-100">{{ highestScores.ww_total }}</th>
              <th class="border border-black p-1 bg-yellow-100">30%</th>
              <th class="border border-black p-1">{{ highestScores.pt1 }}</th>
              <th class="border border-black p-1">{{ highestScores.pt2 }}</th>
              <th class="border border-black p-1">{{ highestScores.pt3 }}</th>
              <th class="border border-black p-1">{{ highestScores.pt4 }}</th>
              <th class="border border-black p-1">{{ highestScores.pt5 }}</th>
              <th class="border border-black p-1">{{ highestScores.pt6 }}</th>
              <th class="border border-black p-1 bg-yellow-100">{{ highestScores.pt_total }}</th>
              <th class="border border-black p-1 bg-yellow-100">50%</th>
              <th class="border border-black p-1">{{ highestScores.exam }}</th>
              <th class="border border-black p-1 bg-yellow-100">20%</th>
              <th class="border border-black p-1 bg-yellow-100"></th>
              <th class="border border-black p-1 bg-yellow-100"></th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(student, index) in students" :key="student.id" class="hover:bg-gray-50">
              <td class="border border-black px-3 py-2 whitespace-nowrap font-medium bg-gray-50 sticky left-0 z-0">
                {{ index + 1 }}. {{ student.name }}
              </td>
              <td class="border border-black p-0">
                <input type="number" v-model="student.quiz1" @input="compute(student)" class="w-full p-2 text-center outline-none bg-transparent" />
              </td>
              <td class="border border-black p-0">
                <input type="number" v-model="student.quiz2" @input="compute(student)" class="w-full p-2 text-center outline-none bg-transparent" />
              </td>
              <td class="border border-black p-0">
                <input type="number" v-model="student.quiz3" @input="compute(student)" class="w-full p-2 text-center outline-none bg-transparent" />
              </td>
              <td class="border border-black p-0">
                <input type="number" v-model="student.quiz4" @input="compute(student)" class="w-full p-2 text-center outline-none bg-transparent" />
              </td>
              <td class="border border-black p-0">
                <input type="number" v-model="student.quiz5" @input="compute(student)" class="w-full p-2 text-center outline-none bg-transparent" />
              </td>
              <td class="border border-black p-0">
                <input type="number" v-model="student.quiz6" @input="compute(student)" class="w-full p-2 text-center outline-none bg-transparent" />
              </td>
              <td class="border border-black text-center font-semibold bg-gray-50">{{ student.ww_total }}</td>
              <td class="border border-black text-center font-semibold bg-blue-50 text-blue-700">{{ student.ww_ws }}</td>
              <td class="border border-black p-0">
                <input type="number" v-model="student.pt1" @input="compute(student)" class="w-full p-2 text-center outline-none bg-transparent" />
              </td>
              <td class="border border-black p-0">
                <input type="number" v-model="student.pt2" @input="compute(student)" class="w-full p-2 text-center outline-none bg-transparent" />
              </td>
              <td class="border border-black p-0">
                <input type="number" v-model="student.pt3" @input="compute(student)" class="w-full p-2 text-center outline-none bg-transparent" />
              </td>
              <td class="border border-black p-0">
                <input type="number" v-model="student.pt4" @input="compute(student)" class="w-full p-2 text-center outline-none bg-transparent" />
              </td>
              <td class="border border-black p-0">
                <input type="number" v-model="student.pt5" @input="compute(student)" class="w-full p-2 text-center outline-none bg-transparent" />
              </td>
              <td class="border border-black p-0">
                <input type="number" v-model="student.pt6" @input="compute(student)" class="w-full p-2 text-center outline-none bg-transparent" />
              </td>
              <td class="border border-black text-center font-semibold bg-gray-50">{{ student.pt_total }}</td>
              <td class="border border-black text-center font-semibold bg-blue-50 text-blue-700">{{ student.pt_ws }}</td>
              <td class="border border-black p-0">
                <input type="number" v-model="student.exam" @input="compute(student)" class="w-full p-2 text-center outline-none bg-transparent" />
              </td>
              <td class="border border-black text-center font-semibold bg-blue-50 text-blue-700">{{ student.exam_ws }}</td>
              <td class="border border-black text-center font-bold bg-amber-50">{{ student.initial_grade }}</td>
              <td class="border border-black text-center font-bold bg-green-50 text-green-800">{{ student.quarterly_grade }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div 
      v-if="showPreviewModal" 
      class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
    >
      <div class="bg-white rounded-2xl shadow-2xl max-w-7xl w-full max-h-[85vh] flex flex-col overflow-hidden animate-fade-in">
        <div class="bg-gradient-to-r from-green-600 to-emerald-700 text-white p-4 flex justify-between items-center shrink-0">
          <div>
            <h3 class="text-xl font-bold">Review Parsed Excel Scores</h3>
            <p class="text-xs text-green-100 mt-0.5">Verify that the imported values and Highest Possible Scores perfectly align.</p>
          </div>
          <span class="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold">
            {{ tempImportData.length }} Rows Parsed
          </span>
        </div>

        <div class="overflow-auto p-4 flex-1 bg-gray-50">
          <table class="w-full text-left border-collapse bg-white rounded-xl overflow-hidden shadow-sm border text-xs">
            <thead class="bg-gray-100 text-gray-700 sticky top-0 border-b">
              <tr>
                <th class="p-3 font-bold">Position / Match Target Name</th>
                <th class="p-3 text-center font-semibold bg-orange-100 text-orange-800">Q1</th>
                <th class="p-3 text-center font-semibold bg-orange-100 text-orange-800">Q2</th>
                <th class="p-3 text-center font-semibold bg-orange-100 text-orange-800">Q3</th>
                <th class="p-3 text-center font-semibold bg-orange-100 text-orange-800">Q4</th>
                <th class="p-3 text-center font-semibold bg-orange-100 text-orange-800">Q5</th>
                <th class="p-3 text-center font-semibold bg-orange-100 text-orange-800">Q6</th>
                <th class="p-3 text-center font-semibold bg-blue-100 text-blue-800">PT1</th>
                <th class="p-3 text-center font-semibold bg-blue-100 text-blue-800">PT2</th>
                <th class="p-3 text-center font-semibold bg-blue-100 text-blue-800">PT3</th>
                <th class="p-3 text-center font-semibold bg-blue-100 text-blue-800">PT4</th>
                <th class="p-3 text-center font-semibold bg-blue-100 text-blue-800">PT5</th>
                <th class="p-3 text-center font-semibold bg-blue-100 text-blue-800">PT6</th>
                <th class="p-3 text-center font-semibold bg-purple-100 text-purple-800">Exam</th>
                <th class="p-3 text-center font-bold bg-amber-100 text-amber-800">Initial Grade</th>
                <th class="p-3 text-center font-bold bg-green-100 text-green-800">Quarterly Grade</th>
              </tr>
            </thead>
            <tbody class="divide-y text-gray-600">
              
              <tr class="bg-amber-50 font-bold text-amber-900 border-b-2 border-amber-200">
                <td class="p-3 bg-amber-100/70 border-r text-amber-950 uppercase tracking-wider font-extrabold">
                  ⭐ HIGHEST POSSIBLE SCORE
                </td>
                <td class="p-3 text-center bg-orange-50 font-extrabold">{{ tempHighestScores.quiz1 }}</td>
                <td class="p-3 text-center bg-orange-50 font-extrabold">{{ tempHighestScores.quiz2 }}</td>
                <td class="p-3 text-center bg-orange-50 font-extrabold">{{ tempHighestScores.quiz3 }}</td>
                <td class="p-3 text-center bg-orange-50 font-extrabold">{{ tempHighestScores.quiz4 }}</td>
                <td class="p-3 text-center bg-orange-50 font-extrabold">{{ tempHighestScores.quiz5 }}</td>
                <td class="p-3 text-center bg-orange-50 font-extrabold">{{ tempHighestScores.quiz6 }}</td>
                <td class="p-3 text-center bg-blue-50 font-extrabold">{{ tempHighestScores.pt1 }}</td>
                <td class="p-3 text-center bg-blue-50 font-extrabold">{{ tempHighestScores.pt2 }}</td>
                <td class="p-3 text-center bg-blue-50 font-extrabold">{{ tempHighestScores.pt3 }}</td>
                <td class="p-3 text-center bg-blue-50 font-extrabold">{{ tempHighestScores.pt4 }}</td>
                <td class="p-3 text-center bg-blue-50 font-extrabold">{{ tempHighestScores.pt5 }}</td>
                <td class="p-3 text-center bg-blue-50 font-extrabold">{{ tempHighestScores.pt6 }}</td>
                <td class="p-3 text-center bg-purple-50 font-extrabold">{{ tempHighestScores.exam }}</td>
                <td class="p-3 text-center bg-amber-100/50 text-amber-900 font-bold">WW:{{ tempHighestScores.ww_total }} | PT:{{ tempHighestScores.pt_total }}</td>
                <td class="p-3 text-center bg-green-100 text-green-900 border-l font-black">
                  HPS Loaded
                </td>
              </tr>

              <tr 
                v-for="(item, idx) in tempImportData" 
                :key="idx"
                class="hover:bg-slate-50 transition-colors"
              >
                <td class="p-3 font-medium text-gray-900 border-r max-w-xs truncate">
                  <span class="text-gray-400 mr-1 font-mono">#{{ idx + 1 }}</span>
                  {{ item.studentName }}
                </td>
                <td class="p-3 text-center bg-orange-50/10">{{ item.quiz1 }}</td>
                <td class="p-3 text-center bg-orange-50/10">{{ item.quiz2 }}</td>
                <td class="p-3 text-center bg-orange-50/10">{{ item.quiz3 }}</td>
                <td class="p-3 text-center bg-orange-50/10">{{ item.quiz4 }}</td>
                <td class="p-3 text-center bg-orange-50/10">{{ item.quiz5 }}</td>
                <td class="p-3 text-center bg-orange-50/10">{{ item.quiz6 }}</td>
                <td class="p-3 text-center bg-blue-50/10">{{ item.pt1 }}</td>
                <td class="p-3 text-center bg-blue-50/10">{{ item.pt2 }}</td>
                <td class="p-3 text-center bg-blue-50/10">{{ item.pt3 }}</td>
                <td class="p-3 text-center bg-blue-50/10">{{ item.pt4 }}</td>
                <td class="p-3 text-center bg-blue-50/10">{{ item.pt5 }}</td>
                <td class="p-3 text-center bg-blue-50/10">{{ item.pt6 }}</td>
                <td class="p-3 text-center bg-purple-50/10">{{ item.exam }}</td>
                <td class="p-3 text-center bg-amber-50 font-semibold border-l text-amber-800">
                  {{ item.initial_grade }}
                </td>
                <td class="p-3 text-center bg-green-50/30 font-bold text-green-800 border-l">
                  {{ item.quarterly_grade }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="border-t bg-gray-100 px-6 py-4 flex items-center justify-end gap-3 shrink-0">
          <button 
            @click="cancelImport"
            :disabled="saving"
            class="px-5 py-2 rounded-xl border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 font-medium transition-all disabled:opacity-50"
          >
            Cancel & Reject
          </button>
          <button 
            @click="saveImportToDatabase"
            :disabled="saving"
            class="px-6 py-2 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700 flex items-center justify-center gap-2 shadow-md hover:shadow-lg disabled:opacity-50 transition-all"
          >
            <span v-if="saving" class="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
            {{ saving ? 'Saving to Database...' : 'Confirm & Save to Server' }}
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
import api from "@/services/api";
import * as XLSX from 'xlsx';

export default {
  data() {
    return {
      // ================= STATE MANAGEMENT =================
      assignments: [],
      selectedAssignment: null,
      students: [],
      fileInput: null, // Bind to template ref if needed via this.$refs.fileInput
      selectedQuarter: '1st',
      loading: false,
      saving: false,
      user: null,

      showPreviewModal: false,
      tempImportData: [],

      // Base Default Fallbacks
        // 👇 ADD THIS HERE
      hpsSource: {},
      defaultHps: {
        quiz1: 0,
        quiz2: 0,
        quiz3: 0,
        quiz4: 0,
        quiz5: 0,
        quiz6: 0,

        ww_total: 0,

        pt1: 0,
        pt2: 0,
        pt3: 0,
        pt4: 0,
        pt5: 0,
        pt6: 0,

        pt_total: 0,

        exam: 0
      },
      highestScores: {},
      tempHighestScores: null
    };
  },

  mounted() {
    this.fetchAssignments();
    const storedUser = localStorage.getItem('user');
    this.user = storedUser ? JSON.parse(storedUser) : null;
  },

  methods: {
    // ================= ASYNC HOOKS =================
    async fetchAssignments() {
      try {
        // 🔥 FIX: Added fallback handler for Laravel data pagination nesting arrays
        const res = await api.get('/assignments');
        this.assignments = res.data.data ?? res.data ?? [];
      } catch (err) {
        console.error("Error fetching assignments:", err);
      }
    },

    async openGrade(assignment) {
      this.selectedAssignment = assignment;

      // ✅ correct dynamic teacher fetch
      this.teacherName =
      assignment.teacher?.name ||
      assignment.teacher_name ||
      '';

      await this.fetchStudents();
    },

    async fetchStudents() {
      try {
        const res = await api.get(`/sections/${this.selectedAssignment.section.id}/students`);
        this.students = (res.data || []).map(s => ({
          id: s.id,
          name: s.name,
          quiz1: 0, quiz2: 0, quiz3: 0, quiz4: 0, quiz5: 0, quiz6: 0,
          pt1: 0, pt2: 0, pt3: 0, pt4: 0, pt5: 0, pt6: 0, exam: 0,
          ww_total: 0, ww_ws: '0.00', pt_total: 0, pt_ws: '0.00',
          exam_ws: '0.00', initial_grade: '0.00', quarterly_grade: 60
        }));
        
        await this.fetchSavedGrades();
      } catch (err) {
        console.error(err);
      }
    },

    async fetchSavedGrades() {
      if (!this.selectedAssignment) return;

      try {
        const res = await api.get('/grades', {
          params: {
            assignment_id: this.selectedAssignment.id,
            quarter: this.selectedQuarter
          }
        });

        const incomingData = res.data || [];

        // ================= HPS FIX (FINAL CLEAN VERSION) =================
        const hpsRecord = incomingData.find(item => item.student_id === 0);

        this.highestScores = {
          ...this.defaultHps,
          ...(hpsRecord?.scores || {}),
          ...(this.tempHighestScores || {})
        };

        // force Vue reactivity refresh
        this.highestScores = { ...this.highestScores };

        // ================= STUDENT GRADES =================
        const dbGradesMap = new Map();

        incomingData.forEach(item => {
          if (item.student_id > 0) {
            dbGradesMap.set(item.student_id, item.scores);
          }
        });

        this.students = this.students.map(student => {
          const savedScores = dbGradesMap.get(student.id);

          const base = {
            ...student,
            quiz1: 0, quiz2: 0, quiz3: 0, quiz4: 0, quiz5: 0, quiz6: 0,
            pt1: 0, pt2: 0, pt3: 0, pt4: 0, pt5: 0, pt6: 0,
            exam: 0
          };

          if (savedScores) {
            base.quiz1 = savedScores.quiz1 ?? 0;
            base.quiz2 = savedScores.quiz2 ?? 0;
            base.quiz3 = savedScores.quiz3 ?? 0;
            base.quiz4 = savedScores.quiz4 ?? 0;
            base.quiz5 = savedScores.quiz5 ?? 0;
            base.quiz6 = savedScores.quiz6 ?? 0;

            base.pt1 = savedScores.pt1 ?? 0;
            base.pt2 = savedScores.pt2 ?? 0;
            base.pt3 = savedScores.pt3 ?? 0;
            base.pt4 = savedScores.pt4 ?? 0;
            base.pt5 = savedScores.pt5 ?? 0;
            base.pt6 = savedScores.pt6 ?? 0;

            base.exam = savedScores.exam ?? 0;
          }

          this.compute(base);
          return base;
        });

      } catch (err) {
        console.error("Error loading grades:", err);
      }
    },

    // ================= FORMULA CALCULATOR =================
    compute(student, overrideHps = null) {
      const hps = overrideHps || this.highestScores || this.defaultHps;

      // ================= STUDENT TOTALS =================
      student.ww_total =
        Number(student.quiz1 || 0) +
        Number(student.quiz2 || 0) +
        Number(student.quiz3 || 0) +
        Number(student.quiz4 || 0) +
        Number(student.quiz5 || 0) +
        Number(student.quiz6 || 0);

      student.pt_total =
        Number(student.pt1 || 0) +
        Number(student.pt2 || 0) +
        Number(student.pt3 || 0) +
        Number(student.pt4 || 0) +
        Number(student.pt5 || 0) +
        Number(student.pt6 || 0);

      // ================= HPS TOTALS =================
      const wwHps =
        Number(hps.quiz1 || 0) +
        Number(hps.quiz2 || 0) +
        Number(hps.quiz3 || 0) +
        Number(hps.quiz4 || 0) +
        Number(hps.quiz5 || 0) +
        Number(hps.quiz6 || 0);

      const ptHps =
        Number(hps.pt1 || 0) +
        Number(hps.pt2 || 0) +
        Number(hps.pt3 || 0) +
        Number(hps.pt4 || 0) +
        Number(hps.pt5 || 0) +
        Number(hps.pt6 || 0);

      const examHps = Number(hps.exam || 0);

      // ================= WEIGHTED SCORES =================
      student.ww_ws =
        wwHps > 0
          ? ((student.ww_total / wwHps) * 30).toFixed(2)
          : "0.00";

      student.pt_ws =
        ptHps > 0
          ? ((student.pt_total / ptHps) * 50).toFixed(2)
          : "0.00";

      student.exam_ws =
        examHps > 0
          ? ((Number(student.exam || 0) / examHps) * 20).toFixed(2)
          : "0.00";

      // ================= FINAL GRADES =================
      student.initial_grade = (
        Number(student.ww_ws) +
        Number(student.pt_ws) +
        Number(student.exam_ws)
      ).toFixed(2);

      student.quarterly_grade = this.transmute(student.initial_grade);
    },

    transmute(grade) {
      const g = Number(grade);
      if (g === 100) return 100;
      if (g >= 98.40) return 99;
      if (g >= 96.80) return 98;
      if (g >= 95.20) return 97;
      if (g >= 93.60) return 96;
      if (g >= 92.00) return 95;
      if (g >= 90.40) return 94;
      if (g >= 88.80) return 93;
      if (g >= 87.20) return 92;
      if (g >= 85.60) return 91;
      if (g >= 84.00) return 90;
      if (g >= 82.40) return 89;
      if (g >= 80.80) return 88;
      if (g >= 79.20) return 87;
      if (g >= 77.60) return 86;
      if (g >= 76.00) return 85;
      if (g >= 74.40) return 84;
      if (g >= 72.80) return 83;
      if (g >= 71.20) return 82;
      if (g >= 69.60) return 81;
      if (g >= 68.00) return 80;
      if (g >= 66.40) return 79;
      if (g >= 64.80) return 78;
      if (g >= 63.20) return 77;
      if (g >= 61.60) return 76;
      if (g >= 60.00) return 75;
      if (g >= 56.00) return 74;
      if (g >= 52.00) return 73;
      if (g >= 48.00) return 72;
      if (g >= 44.00) return 71;
      if (g >= 40.00) return 70;
      if (g >= 36.00) return 69;
      if (g >= 32.00) return 68;
      if (g >= 28.00) return 67;
      if (g >= 24.00) return 66;
      if (g >= 20.00) return 65;
      if (g >= 16.00) return 64;
      if (g >= 12.00) return 63;
      if (g >= 8.00)  return 62;
      if (g >= 4.00)  return 61;
      return 60;
    },

    triggerFile() {
      // Accessing DOM element via options api ref fallback
      if (this.$refs.fileInput) {
        this.$refs.fileInput.click();
      }
    },

    // ================= PARSE SHEET DATA =================
    async handleImport(event) {
      const file = event.target.files?.[0];
      if (!file) return;

      this.loading = true;
      const reader = new FileReader();

      reader.onload = async (e) => {
        try {
          const workbook = XLSX.read(new Uint8Array(e.target.result), { type: "array" });
          const sheetName = workbook.SheetNames.includes("AP_Q1") ? "AP_Q1" : workbook.SheetNames[0];
          const sheet = workbook.Sheets[sheetName];
          const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });

          // 1. Locate the HPS row using a flexible string match
          let hpsRow = null;
          let hpsRowIndex = -1;

          for (let i = 0; i < Math.min(rows.length, 15); i++) {
            const rowToCheck = rows[i];
            if (rowToCheck && rowToCheck.some(cell => {
              const str = String(cell).toUpperCase();
              return str.includes("HIGHEST POSSIBLE SCORE") || str.includes("HIGHEST POSSIBLE");
            })) {
              hpsRow = rowToCheck;
              hpsRowIndex = i;
              break;
            }
          }

          let extractedHps = { ...this.defaultHps };

          if (hpsRow) {
            extractedHps = {
              quiz1: Number(hpsRow[5] || 0),  
              quiz2: Number(hpsRow[6] || 0),  
              quiz3: Number(hpsRow[7] || 0),  
              quiz4: Number(hpsRow[8] || 0),  
              quiz5: Number(hpsRow[9] || 0),  
              quiz6: Number(hpsRow[10] || 0), 
              pt1: Number(hpsRow[18] || 0), 
              pt2: Number(hpsRow[19] || 0), 
              pt3: Number(hpsRow[20] || 0), 
              pt4: Number(hpsRow[21] || 0), 
              pt5: Number(hpsRow[22] || 0), 
              pt6: Number(hpsRow[23] || 0), 
              exam: Number(hpsRow[31] || 0), 
            };
          }

          // 2. Map and parse student rows first
          const parsingBuffer = [];
          const localStudentMap = new Map(this.students.map((s) => [s.name.trim().toLowerCase(), s]));

          rows.forEach((row, index) => {
            if (hpsRowIndex !== -1 && index <= hpsRowIndex) return; // Skip headers/HPS row lines
            if (hpsRowIndex === -1 && index <= 2) return;

            const rawName = row[1] ? String(row[1]).trim() : "";
            if (!rawName) return;

            const upperName = rawName.toUpperCase();
            if (upperName.includes("MALE") || upperName.includes("FEMALE") || upperName.includes("HIGHEST") || upperName.includes("PREPARED")) {
              return;
            }

            const matchedStudent = localStudentMap.get(rawName.toLowerCase());
            if (matchedStudent) {
              parsingBuffer.push({
                id: matchedStudent.id,
                studentName: matchedStudent.name,
                quiz1: Number(row[5] || 0),
                quiz2: Number(row[6] || 0),
                quiz3: Number(row[7] || 0),
                quiz4: Number(row[8] || 0),
                quiz5: Number(row[9] || 0),
                quiz6: Number(row[10] || 0),
                pt1: Number(row[18] || 0),
                pt2: Number(row[19] || 0),
                pt3: Number(row[20] || 0),
                pt4: Number(row[21] || 0),
                pt5: Number(row[22] || 0),
                pt6: Number(row[23] || 0),
                exam: Number(row[31] || 0),
                ww_total: 0, ww_ws: 0, pt_total: 0, pt_ws: 0, exam_ws: 0, initial_grade: 0, quarterly_grade: 60
              });
            }
          });

          // 3. Fallback Check: If the spreadsheet HPS is completely zeroed out,
          // dynamically compute the HPS using the maximum values found in the student rows.
          const checkSum = Object.values(extractedHps).reduce((a, b) => a + b, 0);
          if (checkSum === 0 && parsingBuffer.length > 0) {
            console.warn("HPS row reads as zero. Calculating fallback HPS values from student data.");
            parsingBuffer.forEach(student => {
              extractedHps.quiz1 = Math.max(extractedHps.quiz1, student.quiz1);
              extractedHps.quiz2 = Math.max(extractedHps.quiz2, student.quiz2);
              extractedHps.quiz3 = Math.max(extractedHps.quiz3, student.quiz3);
              extractedHps.quiz4 = Math.max(extractedHps.quiz4, student.quiz4);
              extractedHps.quiz5 = Math.max(extractedHps.quiz5, student.quiz5);
              extractedHps.quiz6 = Math.max(extractedHps.quiz6, student.quiz6);
              extractedHps.pt1 = Math.max(extractedHps.pt1, student.pt1);
              extractedHps.pt2 = Math.max(extractedHps.pt2, student.pt2);
              extractedHps.pt3 = Math.max(extractedHps.pt3, student.pt3);
              extractedHps.pt4 = Math.max(extractedHps.pt4, student.pt4);
              extractedHps.pt5 = Math.max(extractedHps.pt5, student.pt5);
              extractedHps.pt6 = Math.max(extractedHps.pt6, student.pt6);
              extractedHps.exam = Math.max(extractedHps.exam, student.exam);
            });
          }

          // 4. Compute Totals for the HPS Object
          extractedHps.ww_total = extractedHps.quiz1 + extractedHps.quiz2 + extractedHps.quiz3 + extractedHps.quiz4 + extractedHps.quiz5 + extractedHps.quiz6;
          extractedHps.pt_total = extractedHps.pt1 + extractedHps.pt2 + extractedHps.pt3 + extractedHps.pt4 + extractedHps.pt5 + extractedHps.pt6;

          // Commit to state
          this.tempHighestScores = extractedHps;
          this.highestScores = { ...this.defaultHps, ...extractedHps };

          // 5. Run grading computations for all mapped students using the updated HPS limits
          parsingBuffer.forEach(mockRecord => {
            this.compute(mockRecord, extractedHps);
          });

          if (parsingBuffer.length === 0) {
            alert("Could not map student details. Confirm names match database records.");
          } else {
            this.tempImportData = parsingBuffer;
            this.showPreviewModal = true;
          }

        } catch (err) {
          console.error(err);
          alert("Failed to process spreadsheet.");
        } finally {
          this.loading = false;
          event.target.value = "";
        }
      };

      reader.readAsArrayBuffer(file);
    },

    // ================= SAVE PAYLOAD DOWNSTREAM =================
    async saveImportToDatabase() {
  if (this.tempImportData.length === 0) return;

  this.saving = true;

  try {

    /**
     * =========================
     * STUDENT PAYLOAD
     * =========================
     */
    const studentGrades = this.tempImportData.map(item => ({
      student_id: item.id,

      quiz1: item.quiz1,
      quiz2: item.quiz2,
      quiz3: item.quiz3,
      quiz4: item.quiz4,
      quiz5: item.quiz5,
      quiz6: item.quiz6,

      pt1: item.pt1,
      pt2: item.pt2,
      pt3: item.pt3,
      pt4: item.pt4,
      pt5: item.pt5,
      pt6: item.pt6,

      exam: item.exam,

      // ✅ IMPORTANT: send computed quarterly grade
      quarterly_grade: item.quarterly_grade ?? 0
    }));

    /**
     * =========================
     * HPS PAYLOAD (FIXED)
     * =========================
     */
    const hpsPayload = {
      student_id: 0,

      quiz1: this.highestScores.quiz1,
      quiz2: this.highestScores.quiz2,
      quiz3: this.highestScores.quiz3,
      quiz4: this.highestScores.quiz4,
      quiz5: this.highestScores.quiz5,
      quiz6: this.highestScores.quiz6,

      pt1: this.highestScores.pt1,
      pt2: this.highestScores.pt2,
      pt3: this.highestScores.pt3,
      pt4: this.highestScores.pt4,
      pt5: this.highestScores.pt5,
      pt6: this.highestScores.pt6,

      exam: this.highestScores.exam,

      // ❌ REMOVED item.quarterly_grade (invalid scope)
      // HPS should NOT have quarterly grade
    };

    /**
     * =========================
     * FINAL PAYLOAD
     * =========================
     */
    const payload = {
      assignment_id: this.selectedAssignment.id,
      quarter: this.selectedQuarter,

      highest_scores: this.highestScores,

      grades: [
        hpsPayload,
        ...studentGrades
      ]
    };

    await api.post('/grades/bulk-store', payload);
    await this.fetchSavedGrades();

    alert(`Successfully saved ${this.tempImportData.length} students.`);

    this.showPreviewModal = false;

  } catch (err) {
    console.error("SAVE ERROR:", err);
    alert("Error saving grades to database.");
  } finally {
    this.saving = false;
  }
},

    cancelImport() {
      this.showPreviewModal = false;
      this.tempImportData = [];
    },

    goBack() {
      this.selectedAssignment = null;
      this.students = [];
    }
  },
};
</script>