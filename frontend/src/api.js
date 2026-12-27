
const BASE_URL = import.meta.env.VITE_API_URL;
const AI_URL = import.meta.env.VITE_AI_API_URL;

// ================================
// COMMON RESPONSE HANDLER
// ================================
async function handleResponse(res, errorMessage) {
  const responseText = await res.text();

  let result;

  try {
    result = JSON.parse(responseText);
  } catch {
    throw new Error('Server returned an invalid response.');
  }

  if (!res.ok) {
    throw new Error(result.message || errorMessage);
  }

  return result;
}

// ================================
// SIGNUP
// ================================
export async function signup(data) {
  const res = await fetch(`${BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  return handleResponse(res, 'Signup failed');
}

// ================================
// LOGIN
// ================================
export async function login(data) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  return handleResponse(res, 'Login failed');
}

// ================================
// UPLOAD PDF
// ================================
export async function uploadPDF(file) {
  const token = localStorage.getItem('token');

  const formData = new FormData();
  formData.append('pdf', file);

  const res = await fetch(`${BASE_URL}/upload`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  return handleResponse(res, 'PDF upload failed');
}

// ================================
// DELETE PDF
// ================================
export async function deletePDF(documentId) {
  const token = localStorage.getItem('token');

  const res = await fetch(
    `${BASE_URL}/upload/${encodeURIComponent(documentId)}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return handleResponse(res, 'PDF deletion failed');
}

// ================================
// ASK AI WITH DOCUMENT
// ================================
export async function askAI(question, documentId = null) {
  const res = await fetch(`${AI_URL}/ask`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      question,
      document: documentId,
    }),
  });

  return handleResponse(res, 'AI request failed');
}
