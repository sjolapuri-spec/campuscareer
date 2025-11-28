import { writeFile } from 'fs/promises';
import path from 'path';

const firstNames = ['Aditi', 'Vishal C', 'Meera', 'Karan', 'Sara', 'Arjun', 'Nisha', 'Varun', 'Priya', 'Lakshmi', 'Dev', 'Ishita', 'Kabir', 'Ananya', 'Vikram', 'Sonal', 'Rahul', 'Sneha', 'Harsh', 'Diya', 'Neha', 'Siddharth', 'Tanvi', 'Gaurav', 'Ira'];
const lastNames = ['Rao', 'Malhotra', 'Iyer', 'Deshpande', 'Fernandes', 'Patel', 'Singh', 'Verma', 'Menon', 'Chopra', 'Basu', 'Khanna', 'Jain', 'Kulkarni', 'Gupta', 'Sharma', 'Naik', 'Shetty', 'Ahluwalia', 'Joshi'];
const departments = [
  { name: 'Computer Science', code: 'CCS', roles: ['SDE', 'Product Engineer', 'AI Engineer'] },
  { name: 'Information Technology', code: 'CIT', roles: ['Full Stack Developer', 'Data Engineer'] },
  { name: 'Electronics', code: 'CEL', roles: ['Hardware Design Engineer', 'Embedded Engineer'] },
  { name: 'Information Security', code: 'CIS', roles: ['Security Consultant', 'Cyber Analyst'] },
  { name: 'Mechanical', code: 'CME', roles: ['Product Analyst', 'Manufacturing Engineer'] },
];
const roadmapPool = [null, 'role-sde', 'role-product', 'role-cyber', 'role-data'];
const moduleMap = {
  1: ['yr1-foundation-1', 'yr1-soft-1'],
  2: ['yr2-aptitude-1', 'yr1-soft-1'],
  3: ['yr3-technical-1', 'yr2-aptitude-1'],
  4: ['yr4-readiness-1', 'yr4-placement-1'],
};

const randomChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomBetween = (min, max) => Math.random() * (max - min) + min;

function createStudent(index) {
  const first = randomChoice(firstNames);
  const last = randomChoice(lastNames);
  const department = randomChoice(departments);
  const year = Math.floor(Math.random() * 4) + 1;
  const id = `stu-${String(index).padStart(3, '0')}`;
  const username = `${first}${year}${index}`.toLowerCase();
  const usn = `${department.code}${String(1000 + index)}`;
  const targetRole = randomChoice(department.roles);
  const modules = moduleMap[year];

  const placementPlan = {
    targetRole,
    interests: ['Hackathons', 'Clubs', 'Meetups'].slice(0, Math.floor(Math.random() * 3)),
    nextAction: `Focus on ${randomChoice(['mock interviews', 'aptitude sprint', 'resume polish', 'project demo'])}`,
  };

  const modulesProgress = modules.map((moduleId, idx) => ({
    moduleId,
    status: idx === 0 ? 'completed' : randomChoice(['completed', 'in-progress', 'pending']),
    score: idx === 0 ? Math.floor(randomBetween(70, 95)) : null,
    lastUpdated: idx === 0 ? '2025-11-10' : null,
  }));

  return {
    id,
    username,
    usn,
    name: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}@univ.edu`,
    year,
    department: department.name,
    academics: {
      cgpa: Number(randomBetween(6.5, 9.5).toFixed(2)),
      attendance: Math.floor(randomBetween(75, 98)),
      backlogs: Math.random() > 0.85 ? 1 : 0,
    },
    skills: {
      foundation: ['Problem Solving Basics', 'Digital Fluency'],
      technical: ['Python Essentials', targetRole],
      soft: ['Communication', 'Team Collaboration'],
    },
    skillMatrix: [
      { name: 'Python', level: randomChoice(['Beginner', 'Intermediate', 'Advanced']) },
      { name: 'Communication', level: randomChoice(['Beginner', 'Intermediate', 'Advanced']) },
    ],
    modulesProgress,
    placementPlan,
    learningLog: [],
    readinessScore: Number(randomBetween(0.35, 0.95).toFixed(2)),
    selectedRoadmapId: randomChoice(roadmapPool),
  };
}

const totalStudents = 50;
const students = Array.from({ length: totalStudents }, (_v, idx) => createStudent(idx + 1));

const filePath = path.resolve('data', 'students.json');
await writeFile(filePath, JSON.stringify(students, null, 2));
console.log(`Generated ${totalStudents} students at ${filePath}`);
