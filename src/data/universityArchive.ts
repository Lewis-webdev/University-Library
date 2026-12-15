import type { PastPaper } from '../types/library';

export const CORE_ARCHIVE_PAPERS: PastPaper[] = [
  {
    id: 'comp225-2026-s1-main',
    courseCode: 'COMP 225',
    courseTitle: 'Data Structure and Algorithms',
    faculty: 'School of Science',
    department: 'Department of Mathematics & Computer Science',
    academicYear: '2025/2026',
    year: 2026,
    semester: 'Semester 1',
    examType: 'Main Examination',
    lecturer: 'Departmental Archive',
    durationMinutes: 180,
    totalMarks: 70,
    instructions:
      'Answer Question 1 (Compulsory, 30 marks) and ANY TWO questions from Section B (20 marks each). Clearly state asymptotic time complexities.',
    questionsText: `SECTION A — COMPULSORY (30 MARKS)

Question 1
(a) Compare singly linked lists, doubly linked lists, and dynamic arrays with respect to memory layout, random access, and insertion complexity. [10 marks]
(b) Insert the keys [41, 20, 65, 11, 29, 50, 91, 32] sequentially into an initially empty Binary Search Tree and perform an in-order, pre-order, and post-order traversal. [10 marks]
(c) Trace QuickSort on the array [38, 27, 43, 3, 9, 82, 10] using the last element as pivot, and analyze its worst-case vs. average-case recurrence. [10 marks]

SECTION B — ANSWER ANY TWO QUESTIONS (40 MARKS)

Question 2 (20 marks)
(a) Trace Dijkstra's single-source shortest path algorithm on a 6-vertex weighted directed graph starting from vertex A. [12 marks]
(b) Explain how hash collisions are resolved using separate chaining versus linear probing. [8 marks]

Question 3 (20 marks)
(a) Convert the infix expression (A + B) * (C - D / E) into postfix notation using a stack, showing the stack state at every token. [10 marks]
(b) Write a recursive and an iterative algorithm for Breadth-First Search (BFS) on an adjacency-list graph. [10 marks]`,
    markingNotes:
      'Q1(c): Average-case T(n) = 2T(n/2) + Theta(n) -> Theta(n log n); worst-case sorted input -> Theta(n^2).',
    hasSolutions: true,
    visibility: 'public',
    pageImages: [],
    uploadedByUid: 'uoe-maintenance',
    uploadedByName: 'UoE Library Maintenance',
    source: 'archive',
    createdAtIso: '2026-04-12T09:00:00Z',
  },
  {
    id: 'comp214-2025-s2-main',
    courseCode: 'COMP 214',
    courseTitle: 'Database Systems',
    faculty: 'School of Science',
    department: 'Department of Mathematics & Computer Science',
    academicYear: '2024/2025',
    year: 2025,
    semester: 'Semester 2',
    examType: 'Main Examination',
    lecturer: 'Departmental Archive',
    durationMinutes: 180,
    totalMarks: 70,
    instructions:
      'Answer Question 1 (Compulsory, 30 marks) and ANY TWO questions from Section B (20 marks each). Write valid ANSI SQL statements.',
    questionsText: `SECTION A — COMPULSORY (30 MARKS)

Question 1
(a) Design an Entity-Relationship Diagram (ERD) for the University of Eldoret Library Past Papers Repository tracking Schools, Courses, Past Papers, and Student Bookmarks. State all cardinalities. [12 marks]
(b) Normalize the unnormalized relation Enrollment(StudentID, StudentName, UnitCode, UnitTitle, Lecturer, Marks) up to Third Normal Form (3NF), clearly explaining transitive dependencies removed. [10 marks]
(c) Explain the ACID properties of database transactions using a library circulation update example. [8 marks]

SECTION B — ANSWER ANY TWO QUESTIONS (40 MARKS)

Question 2 (20 marks)
Given tables Units(unit_code, unit_name, school_id) and PastPapers(paper_id, unit_code, exam_year, semester):
Write SQL queries to: (i) retrieve all units with more than 3 past papers since 2020; (ii) find units with no archived papers in 2025; and (iii) create an index optimizing unit_code + exam_year lookup.

Question 3 (20 marks)
Discuss B+ Tree indexing, two-phase locking (2PL) deadlock detection, and write-ahead logging (WAL) crash recovery.`,
    markingNotes:
      'Q1(b): 1NF removes repeating groups; 2NF separates partial dependencies (StudentID -> StudentName, UnitCode -> UnitTitle, Lecturer); 3NF removes any remaining transitive dependencies.',
    hasSolutions: true,
    visibility: 'public',
    pageImages: [],
    uploadedByUid: 'uoe-maintenance',
    uploadedByName: 'UoE Library Maintenance',
    source: 'archive',
    createdAtIso: '2025-11-20T09:00:00Z',
  },
  {
    id: 'comp211-2025-s1-main',
    courseCode: 'COMP 211',
    courseTitle: 'Assembly Language Programming',
    faculty: 'School of Science',
    department: 'Department of Mathematics & Computer Science',
    academicYear: '2024/2025',
    year: 2025,
    semester: 'Semester 1',
    examType: 'Main Examination',
    lecturer: 'Departmental Archive',
    durationMinutes: 180,
    totalMarks: 70,
    instructions:
      'Answer Question 1 (Compulsory, 30 marks) and ANY TWO questions from Section B (20 marks each). Comment x86 assembly instructions clearly.',
    questionsText: `SECTION A — COMPULSORY (30 MARKS)

Question 1
(a) Explain the roles of the general-purpose registers (EAX, EBX, ECX, EDX), instruction pointer (EIP), and FLAGS register in x86 architecture. [10 marks]
(b) Differentiate between immediate, direct, register-indirect, and base-indexed addressing modes with valid assembly examples. [10 marks]
(c) Write an x86 assembly routine that computes the sum of an array of 10 unsigned 16-bit integers stored at label NUM_ARR and places the result in DX. [10 marks]

SECTION B — ANSWER ANY TWO QUESTIONS (40 MARKS)

Question 2 (20 marks)
Describe the stack frame lifecycle during a procedure call (CALL, PUSH EBP, MOV EBP, ESP, RET), including parameter passing and stack cleanup conventions.

Question 3 (20 marks)
Trace bitwise shift and mask operations (SHL, SHR, AND, OR, XOR) to pack and unpack an RGB color byte or status control word.`,
    markingNotes: '',
    hasSolutions: false,
    visibility: 'public',
    pageImages: [],
    uploadedByUid: 'uoe-maintenance',
    uploadedByName: 'UoE Library Maintenance',
    source: 'archive',
    createdAtIso: '2025-04-11T09:00:00Z',
  },
  {
    id: 'phys222-2024-s2-main',
    courseCode: 'PHYS 222',
    courseTitle: 'Circuit Theory and Electronics',
    faculty: 'School of Science',
    department: 'Department of Physics',
    academicYear: '2023/2024',
    year: 2024,
    semester: 'Semester 2',
    examType: 'Main Examination',
    lecturer: 'Departmental Archive',
    durationMinutes: 180,
    totalMarks: 70,
    instructions:
      'Answer Question 1 (Compulsory, 30 marks) and ANY TWO questions from Section B (20 marks each). Non-programmable calculators allowed.',
    questionsText: `SECTION A — COMPULSORY (30 MARKS)

Question 1
(a) State Thevenin's and Norton's theorems and determine the Thevenin equivalent circuit seen by a 10-ohm load resistor in a two-loop DC bridge network. [12 marks]
(b) Sketch the V-I characteristic of a silicon p-n junction diode under forward and reverse bias, indicating knee voltage and Zener breakdown region. [10 marks]
(c) Calculate the resonant frequency and bandwidth of a series RLC circuit with R = 20 ohms, L = 50 mH, and C = 10 microF. [8 marks]

SECTION B — ANSWER ANY TWO QUESTIONS (40 MARKS)

Question 2 (20 marks)
Analyze a common-emitter BJT amplifier with voltage-divider bias (VCC = 12 V, beta = 100), finding Q-point (ICQ, VCEQ) and small-signal voltage gain.

Question 3 (20 marks)
Derive the closed-loop gain of an inverting and a non-inverting operational amplifier configuration assuming ideal op-amp rules.`,
    markingNotes:
      'Q1(c): f_0 = 1 / (2*pi*sqrt(L*C)) = 225.08 Hz; Bandwidth = R / (2*pi*L) = 63.66 Hz.',
    hasSolutions: true,
    visibility: 'public',
    pageImages: [],
    uploadedByUid: 'uoe-maintenance',
    uploadedByName: 'UoE Library Maintenance',
    source: 'archive',
    createdAtIso: '2024-11-18T09:00:00Z',
  },
  {
    id: 'comp221-2024-s1-main',
    courseCode: 'COMP 221',
    courseTitle: 'Computer Logic Design',
    faculty: 'School of Science',
    department: 'Department of Mathematics & Computer Science',
    academicYear: '2023/2024',
    year: 2024,
    semester: 'Semester 1',
    examType: 'Main Examination',
    lecturer: 'Departmental Archive',
    durationMinutes: 180,
    totalMarks: 70,
    instructions:
      'Answer Question 1 (Compulsory, 30 marks) and ANY TWO questions from Section B (20 marks each). Draw clean Karnaugh maps and logic gate diagrams.',
    questionsText: `SECTION A — COMPULSORY (30 MARKS)

Question 1
(a) Simplify the Boolean function F(A, B, C, D) = Sigma m(0, 2, 5, 7, 8, 10, 13, 15) using a 4-variable Karnaugh map and implement the minimal Sum-of-Products using NAND gates only. [12 marks]
(b) Design a 4-to-1 multiplexer using basic AND/OR/NOT gates and use it to implement F(X, Y, Z) = Sigma m(1, 2, 4, 7). [10 marks]
(c) Contrast combinational and sequential logic circuits, explaining race-around condition in JK flip-flops. [8 marks]

SECTION B — ANSWER ANY TWO QUESTIONS (40 MARKS)

Question 2 (20 marks)
Design a synchronous 3-bit up-down counter using D flip-flops, providing state transition table, excitation maps, and circuit diagram.

Question 3 (20 marks)
Design a 4-bit ripple-carry adder vs. carry-lookahead adder and compare propagation delay scaling.`,
    markingNotes: '',
    hasSolutions: false,
    visibility: 'public',
    pageImages: [],
    uploadedByUid: 'uoe-maintenance',
    uploadedByName: 'UoE Library Maintenance',
    source: 'archive',
    createdAtIso: '2024-04-09T09:00:00Z',
  },
  {
    id: 'comp226-2025-s2-main',
    courseCode: 'COMP 226',
    courseTitle: 'Data Communication',
    faculty: 'School of Science',
    department: 'Department of Mathematics & Computer Science',
    academicYear: '2024/2025',
    year: 2025,
    semester: 'Semester 2',
    examType: 'Main Examination',
    lecturer: 'Departmental Archive',
    durationMinutes: 180,
    totalMarks: 70,
    instructions:
      'Answer Question 1 (Compulsory, 30 marks) and ANY TWO questions from Section B (20 marks each).',
    questionsText: `SECTION A — COMPULSORY (30 MARKS)

Question 1
(a) State Nyquist's noiseless channel theorem and Shannon's noisy channel capacity formula. Compute maximum bit rate for a 4 MHz channel with SNR = 30 dB. [10 marks]
(b) Encode the binary stream 10110010 using NRZ-L, Manchester, and Differential Manchester line coding schemes. [10 marks]
(c) Compare Time-Division Multiplexing (TDM), Frequency-Division Multiplexing (FDM), and Statistical TDM. [10 marks]

SECTION B — ANSWER ANY TWO QUESTIONS (40 MARKS)

Question 2 (20 marks)
Compute the CRC remainder for dataword 1101011011 using generator polynomial x^4 + x + 1 and demonstrate single-bit error detection at the receiver.

Question 3 (20 marks)
Contrast circuit switching, datagram packet switching, and virtual-circuit packet switching across setup delay, jitter, and routing resilience.`,
    markingNotes:
      'Q1(a): SNR = 10^(30/10) = 1000. Shannon capacity C = 4*10^6 * log2(1001) ≈ 39.87 Mbps.',
    hasSolutions: true,
    visibility: 'public',
    pageImages: [],
    uploadedByUid: 'uoe-maintenance',
    uploadedByName: 'UoE Library Maintenance',
    source: 'archive',
    createdAtIso: '2025-11-24T09:00:00Z',
  },
  {
    id: 'comp215-2023-s2-main',
    courseCode: 'COMP 215',
    courseTitle: 'Fundamentals of Networking',
    faculty: 'School of Science',
    department: 'Department of Mathematics & Computer Science',
    academicYear: '2022/2023',
    year: 2023,
    semester: 'Semester 2',
    examType: 'Main Examination',
    lecturer: 'Departmental Archive',
    durationMinutes: 180,
    totalMarks: 70,
    instructions:
      'Answer Question 1 (Compulsory, 30 marks) and ANY TWO questions from Section B (20 marks each). Show subnet binary masks clearly.',
    questionsText: `SECTION A — COMPULSORY (30 MARKS)

Question 1
(a) Given the IPv4 block 192.168.40.0/24, use Variable Length Subnet Masking (VLSM) to allocate subnets for four campus departments requiring 60, 28, 12, and 6 hosts respectively. Specify network address, subnet mask, usable range, and broadcast address for each. [14 marks]
(b) Compare the 7-layer OSI model with the 4-layer TCP/IP suite, naming protocols at Transport and Network layers. [8 marks]
(c) Explain how ARP resolves an IPv4 address to a MAC address on an Ethernet LAN. [8 marks]

SECTION B — ANSWER ANY TWO QUESTIONS (40 MARKS)

Question 2 (20 marks)
Explain the TCP 3-way handshake, sliding-window flow control, and AIMD congestion avoidance.

Question 3 (20 marks)
Compare Distance Vector routing (RIP) against Link-State routing (OSPF) regarding convergence speed and count-to-infinity prevention.`,
    markingNotes: '',
    hasSolutions: false,
    visibility: 'public',
    pageImages: [],
    uploadedByUid: 'uoe-maintenance',
    uploadedByName: 'UoE Library Maintenance',
    source: 'archive',
    createdAtIso: '2023-12-04T09:00:00Z',
  },
  {
    id: 'comp223-2026-s1-midterm',
    courseCode: 'COMP 223',
    courseTitle: 'Internet Programming',
    faculty: 'School of Science',
    department: 'Department of Mathematics & Computer Science',
    academicYear: '2025/2026',
    year: 2026,
    semester: 'Semester 1',
    examType: 'Midterm Assessment',
    lecturer: 'Departmental Archive',
    durationMinutes: 90,
    totalMarks: 40,
    instructions:
      'Answer ALL THREE questions. Write clean semantic HTML5, CSS3, and modern JavaScript.',
    questionsText: `Question 1 (14 marks)
Explain the HTTP request-response lifecycle, comparing GET, POST, PUT, and DELETE semantics along with common status codes (200, 201, 400, 403, 404, 500).

Question 2 (14 marks)
Write an asynchronous JavaScript function using fetch() and async/await to query a university library search API (/api/papers?q=...) and safely render matching results into the DOM without XSS vulnerabilities.

Question 3 (12 marks)
Contrast Flexbox and CSS Grid layouts and explain how media queries achieve responsive mobile-to-desktop layouts.`,
    markingNotes:
      'Q2: Award full marks for using textContent/createElement rather than innerHTML with unsanitized API strings.',
    hasSolutions: true,
    visibility: 'public',
    pageImages: [],
    uploadedByUid: 'uoe-maintenance',
    uploadedByName: 'UoE Library Maintenance',
    source: 'archive',
    createdAtIso: '2026-02-25T09:00:00Z',
  },
  {
    id: 'comp227-2022-s1-main',
    courseCode: 'COMP 227',
    courseTitle: 'Digital Multimedia Concepts and Technologies',
    faculty: 'School of Science',
    department: 'Department of Mathematics & Computer Science',
    academicYear: '2021/2022',
    year: 2022,
    semester: 'Semester 1',
    examType: 'Main Examination',
    lecturer: 'Departmental Archive',
    durationMinutes: 150,
    totalMarks: 70,
    instructions:
      'Answer Question 1 (Compulsory, 30 marks) and ANY TWO questions from Section B (20 marks each).',
    questionsText: `SECTION A — COMPULSORY (30 MARKS)

Question 1
(a) Calculate the uncompressed file size (in MiB) of a 3-minute stereo audio recording sampled at 44.1 kHz with 16-bit depth. [10 marks]
(b) Explain Nyquist sampling theorem and aliasing distortion during analog-to-digital conversion. [10 marks]
(c) Distinguish between lossless compression (Run-Length Encoding, Huffman coding) and lossy compression (JPEG DCT quantization). [10 marks]

SECTION B — ANSWER ANY TWO QUESTIONS (40 MARKS)

Question 2 (20 marks)
Compare RGB additive color spaces, CMYK subtractive color spaces, and YCbCr chroma subsampling (4:4:4 vs. 4:2:0) in video compression.

Question 3 (20 marks)
Explain intra-frame (I-frame) vs. inter-frame (P-frame, B-frame) temporal prediction in H.264/MPEG video encoding.`,
    markingNotes:
      'Q1(a): 44,100 * 2 bytes * 2 channels * 180 s = 31,752,000 bytes ≈ 30.28 MiB.',
    hasSolutions: true,
    visibility: 'public',
    pageImages: [],
    uploadedByUid: 'uoe-maintenance',
    uploadedByName: 'UoE Library Maintenance',
    source: 'archive',
    createdAtIso: '2022-04-15T09:00:00Z',
  },
  {
    id: 'engr304-2025-s2-main',
    courseCode: 'ENGR 304',
    courseTitle: 'Engineering Thermodynamics & Heat Transfer',
    faculty: 'School of Engineering',
    department: 'Department of Mechanical & Production Engineering',
    academicYear: '2024/2025',
    year: 2025,
    semester: 'Semester 2',
    examType: 'Main Examination',
    lecturer: 'Departmental Archive',
    durationMinutes: 180,
    totalMarks: 70,
    instructions:
      'Steam tables are provided. Answer Question 1 (Compulsory, 30 marks) and ANY TWO questions from Section B (20 marks each).',
    questionsText: `SECTION A — COMPULSORY (30 MARKS)

Question 1
(a) State the First and Second Laws of Thermodynamics for a steady-flow open control volume and derive the steady-flow energy equation (SFEE). [10 marks]
(b) Air enters an adiabatic nozzle steadily at 300 kPa, 200°C, and 45 m/s and exits at 100 kPa and 180 m/s. Determine the exit temperature and area ratio. [12 marks]
(c) Define Biot number (Bi) and state the validity limit for lumped-capacitance transient conduction. [8 marks]

SECTION B — ANSWER ANY TWO QUESTIONS (40 MARKS)

Question 2 (20 marks)
An ideal air-standard Brayton cycle operates with pressure ratio 8, compressor inlet 300 K, and turbine inlet 1300 K (k = 1.4). Calculate cycle temperatures, back-work ratio, and thermal efficiency.`,
    markingNotes: '',
    hasSolutions: false,
    visibility: 'public',
    pageImages: [],
    uploadedByUid: 'uoe-maintenance',
    uploadedByName: 'UoE Library Maintenance',
    source: 'archive',
    createdAtIso: '2025-11-18T09:00:00Z',
  },
  {
    id: 'agri302-2024-s1-main',
    courseCode: 'AGRI 302',
    courseTitle: 'Soil Fertility, Plant Nutrition & Crop Productivity',
    faculty: 'School of Agriculture & Biotechnology',
    department: 'Department of Soil Science',
    academicYear: '2023/2024',
    year: 2024,
    semester: 'Semester 1',
    examType: 'Main Examination',
    lecturer: 'Departmental Archive',
    durationMinutes: 180,
    totalMarks: 70,
    instructions:
      'Answer ALL questions in Section A (30 marks) and ANY TWO questions from Section B (20 marks each).',
    questionsText: `SECTION A — COMPULSORY (30 MARKS)

Question 1
(a) Distinguish between active acidity, exchangeable acidity, and reserve acidity in highland humic nitisols of Uasin Gishu County. [10 marks]
(b) Calculate the mass of agricultural limestone (85% CaCO3 equivalent) required per hectare to raise topsoil pH from 4.8 to 6.0. [10 marks]
(c) Describe three mechanisms of phosphorus fixation in acidic soils and two management remedies. [10 marks]

SECTION B — ANSWER ANY TWO QUESTIONS (40 MARKS)

Question 2 (20 marks)
Trace biological nitrogen fixation in leguminous root nodules, detailing nitrogenase sensitivity to oxygen and leghemoglobin.`,
    markingNotes: '',
    hasSolutions: false,
    visibility: 'public',
    pageImages: [],
    uploadedByUid: 'uoe-maintenance',
    uploadedByName: 'UoE Library Maintenance',
    source: 'archive',
    createdAtIso: '2024-04-08T09:00:00Z',
  },
  {
    id: 'bbm315-2023-s2-main',
    courseCode: 'BBM 315',
    courseTitle: 'Corporate Finance & Investment Valuation',
    faculty: 'School of Business & Management Sciences',
    department: 'Department of Finance & Accounting',
    academicYear: '2022/2023',
    year: 2023,
    semester: 'Semester 2',
    examType: 'Main Examination',
    lecturer: 'Departmental Archive',
    durationMinutes: 180,
    totalMarks: 70,
    instructions:
      'Non-programmable scientific calculators are permitted. Answer Question 1 (Compulsory, 30 marks) and ANY TWO questions from Section B.',
    questionsText: `SECTION A — COMPULSORY (30 MARKS)

Question 1
Eldoret Agro-Processing Ltd is evaluating two mutually exclusive milling lines (WACC = 11.5%). Compute NPV, IRR, and Equivalent Annual Annuity (EAA) for Line Alpha and Line Beta and advise management.

SECTION B — ANSWER ANY TWO QUESTIONS (40 MARKS)

Question 2 (20 marks)
State Modigliani-Miller Propositions I and II with corporate taxes (Tc = 30%), and contrast with the Static Trade-Off Theory.`,
    markingNotes: '',
    hasSolutions: false,
    visibility: 'public',
    pageImages: [],
    uploadedByUid: 'uoe-maintenance',
    uploadedByName: 'UoE Library Maintenance',
    source: 'archive',
    createdAtIso: '2023-11-22T09:00:00Z',
  },
  {
    id: 'educ210-2021-s1-main',
    courseCode: 'EDUC 210',
    courseTitle: 'Curriculum Development, Pedagogy & Assessment',
    faculty: 'School of Education',
    department: 'Department of Curriculum & Instruction',
    academicYear: '2020/2021',
    year: 2021,
    semester: 'Semester 1',
    examType: 'Main Examination',
    lecturer: 'Departmental Archive',
    durationMinutes: 150,
    totalMarks: 70,
    instructions:
      'Answer Question 1 (Compulsory, 30 marks) and ANY TWO questions from Section B (20 marks each).',
    questionsText: `SECTION A — COMPULSORY (30 MARKS)

Question 1
(a) Compare Ralph Tyler's objective curriculum model with Hilda Taba's grassroots inductive model. [12 marks]
(b) Design a Table of Specifications for a 50-mark assessment across Bloom's Taxonomy levels. [10 marks]
(c) Distinguish between formative assessment for learning and summative assessment of learning. [8 marks]

SECTION B — ANSWER ANY TWO QUESTIONS (40 MARKS)

Question 2 (20 marks)
Discuss five determinants of curriculum change in East African secondary and tertiary institutions.`,
    markingNotes: '',
    hasSolutions: false,
    visibility: 'public',
    pageImages: [],
    uploadedByUid: 'uoe-maintenance',
    uploadedByName: 'UoE Library Maintenance',
    source: 'archive',
    createdAtIso: '2021-04-16T09:00:00Z',
  },
  {
    id: 'chem211-2020-s1-main',
    courseCode: 'CHEM 211',
    courseTitle: 'Organic Chemistry II & Stereochemistry',
    faculty: 'School of Science',
    department: 'Department of Chemistry & Biochemistry',
    academicYear: '2020/2021',
    year: 2020,
    semester: 'Semester 1',
    examType: 'Main Examination',
    lecturer: 'Departmental Archive',
    durationMinutes: 180,
    totalMarks: 70,
    instructions:
      'Answer ALL questions in Section A (30 marks) and ANY TWO questions from Section B (20 marks each).',
    questionsText: `SECTION A — COMPULSORY (30 MARKS)

Question 1
(a) Assign Cahn-Ingold-Prelog (R/S) configurations to (2R,3S)-tartaric acid and explain optical inactivity of meso isomers. [10 marks]
(b) Compare SN1 and SN2 nucleophilic substitution mechanisms across kinetics, solvent polarity, and stereochemistry. [12 marks]
(c) Predict the major E2 elimination product of trans-1-bromo-2-methylcyclohexane with sodium ethoxide. [8 marks]

SECTION B — ANSWER ANY TWO QUESTIONS (40 MARKS)

Question 2 (20 marks)
Propose multi-step syntheses starting from benzene or propene for p-nitrobenzoic acid and 2-phenylpropan-2-ol.`,
    markingNotes: '',
    hasSolutions: false,
    visibility: 'public',
    pageImages: [],
    uploadedByUid: 'uoe-maintenance',
    uploadedByName: 'UoE Library Maintenance',
    source: 'archive',
    createdAtIso: '2020-03-19T09:00:00Z',
  },
  {
    id: 'envs204-2023-s2-main',
    courseCode: 'ENVS 204',
    courseTitle: 'Environmental Impact Assessment & Watershed Management',
    faculty: 'School of Environmental Studies',
    department: 'Department of Environmental Monitoring, Planning & Management',
    academicYear: '2022/2023',
    year: 2023,
    semester: 'Semester 2',
    examType: 'Main Examination',
    lecturer: 'Departmental Archive',
    durationMinutes: 180,
    totalMarks: 70,
    instructions:
      'Answer ALL questions in Section A (30 marks) and ANY TWO questions from Section B (20 marks each).',
    questionsText: `SECTION A — COMPULSORY (30 MARKS)

Question 1
(a) Outline the statutory Environmental Impact Assessment (EIA) cycle from project screening to annual environmental audits. [12 marks]
(b) Construct a Leopold interaction matrix excerpt for a solid waste transfer station adjacent to the Sosiani River watershed. [10 marks]
(c) Differentiate between EIA and Strategic Environmental Assessment (SEA). [8 marks]`,
    markingNotes: '',
    hasSolutions: false,
    visibility: 'public',
    pageImages: [],
    uploadedByUid: 'uoe-maintenance',
    uploadedByName: 'UoE Library Maintenance',
    source: 'archive',
    createdAtIso: '2023-12-01T09:00:00Z',
  },
  {
    id: 'hrd201-2021-s2-main',
    courseCode: 'HRD 201',
    courseTitle: 'Communication Skills & Research Methods',
    faculty: 'School of Human Resource Development',
    department: 'Department of Communication & Development Studies',
    academicYear: '2020/2021',
    year: 2021,
    semester: 'Semester 2',
    examType: 'Main Examination',
    lecturer: 'Departmental Archive',
    durationMinutes: 120,
    totalMarks: 70,
    instructions:
      'Answer Question 1 (Compulsory, 30 marks) and ANY TWO questions from Section B (20 marks each).',
    questionsText: `SECTION A — COMPULSORY (30 MARKS)

Question 1
(a) Distinguish between active listening barriers and semantic noise in academic lectures. [10 marks]
(b) Prepare APA 7th edition reference entries for a peer-reviewed journal article and an edited book chapter. [10 marks]
(c) Explain the SQ3R reading strategy and synthesis matrices. [10 marks]`,
    markingNotes: '',
    hasSolutions: false,
    visibility: 'public',
    pageImages: [],
    uploadedByUid: 'uoe-maintenance',
    uploadedByName: 'UoE Library Maintenance',
    source: 'archive',
    createdAtIso: '2021-11-29T09:00:00Z',
  },
];

export const SEED_FIRESTORE_PAPERS = CORE_ARCHIVE_PAPERS.slice(0, 8);
