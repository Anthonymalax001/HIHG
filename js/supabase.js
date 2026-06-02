// js/supabase.js
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL  = 'https://xsohlywssafkpedlexmg.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhzb2hseXdzc2Fma3BlZGxleG1nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4MjE0NTEsImV4cCI6MjA5NTM5NzQ1MX0.urGJi4_jZFLV4uqRyW3tkFJbIakQ4h519soDe4YOFsQ';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

// Base path works on both live server and production.
const BASE = window.location.origin + window.location.pathname
  .replace(/\/[^/]*$/, '/')
  .replace(/(?:portals\/.*|admin\/.*)$/, '');

// ---- AUTH HELPERS ----

export async function getProfile() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();
  if (error) console.warn('Profile lookup failed', error);
  return data;
}

function loginUrlForRoles(roles) {
  const isAdminOnly = roles.length === 1 && roles[0] === 'admin';
  return BASE + (isAdminOnly ? 'admin/' : 'login.html');
}

export async function requireRole(allowedRoles) {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  const loginUrl = loginUrlForRoles(roles);
  const profile = await getProfile();
  if (!profile) { window.location.href = loginUrl; return; }
  if (!roles.includes(profile.role)) {
    await supabase.auth.signOut();
    window.location.href = loginUrl + '?signout=1';
    return;
  }
  return profile;
}

export async function signOut() {
  await supabase.auth.signOut();
  try { window.localStorage.removeItem('parentStudentLogin'); } catch (_) {}
  window.location.href = BASE + 'login.html?signout=1';
}

export async function loginWithEmail(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function loginAsParent(studentName, admissionNo) {
  const cleanName = studentName.trim();
  const email    = `${cleanName.toLowerCase().replace(/\s+/g, '_')}@kisasi.internal`;
  const password = admissionNo.trim();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  try {
    await supabase.auth.updateUser({
      data: {
        role: 'parent',
        studentName: cleanName,
        student_name: cleanName,
        admissionNo: password,
        admission_no: password
      }
    });
  } catch (_) {}
  try {
    window.localStorage.setItem('parentStudentLogin', JSON.stringify({
      email,
      studentName: cleanName,
      admissionNo: password
    }));
  } catch (_) {}
  return data;
}

export function redirectToDashboard(role) {
  const routes = {
    admin:   BASE + 'portals/admin/dashboard.html',
    teacher: BASE + 'portals/teacher/dashboard.html',
    parent:  BASE + 'portals/parent/dashboard.html',
    student: BASE + 'portals/parent/dashboard.html',
  };
  window.location.href = routes[role] || BASE + 'login.html';
}

// ---- UTILITY HELPERS ----

export function formatDate(dateStr) {
  if (!dateStr) return '--';
  return new Date(dateStr).toLocaleDateString('en-KE', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}

export function formatKES(amount) {
  if (amount == null) return '--';
  return 'KES ' + Number(amount).toLocaleString('en-KE', {
    minimumFractionDigits: 2, maximumFractionDigits: 2
  });
}

export function showToast(message, type = 'success') {
  const colors = {
    success: 'background:#16a34a',
    error:   'background:#dc2626',
    info:    'background:#4f46e5',
    warning: 'background:#d97706',
  };
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.style.cssText = `position:fixed;bottom:24px;right:24px;z-index:9999;padding:12px 20px;border-radius:8px;color:#fff;font-size:14px;font-family:sans-serif;box-shadow:0 4px 12px rgba(0,0,0,0.15);transition:opacity .3s;${colors[type]}`;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3500);
}
