const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'Profect CRM <onboarding@resend.dev>';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

export function isEmailConfigured() {
  return Boolean(RESEND_API_KEY);
}

export async function sendInviteEmail({ to, workspaceName, inviterName, role, token }) {
  if (!isEmailConfigured()) {
    throw new Error('RESEND_API_KEY não configurada no servidor. Veja o arquivo .env.example.');
  }

  const acceptUrl = `${FRONTEND_URL}/accept-invite?token=${token}`;
  const roleLabel = role === 'admin' ? 'Administrador' : 'Membro';

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: RESEND_FROM_EMAIL,
      to: [to],
      subject: `${inviterName} convidou você para o workspace "${workspaceName}"`,
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
          <h2 style="color: #6d1af2;">Você foi convidado para o Profect CRM</h2>
          <p><strong>${inviterName}</strong> convidou você para colaborar no workspace <strong>${workspaceName}</strong>, como <strong>${roleLabel}</strong>.</p>
          <p style="margin: 24px 0;">
            <a href="${acceptUrl}" style="background:#6d1af2; color:#fff; padding:10px 20px; border-radius:8px; text-decoration:none; font-weight:600;">
              Aceitar convite
            </a>
          </p>
          <p style="color:#64748b; font-size:12px;">Este link expira em 7 dias. Se você não esperava este convite, pode ignorar este e-mail.</p>
        </div>
      `
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Falha ao enviar e-mail via Resend: ${errText}`);
  }

  return res.json();
}
