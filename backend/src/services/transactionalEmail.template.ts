type TransactionalEmailInput = {
  heading: string;
  preheader: string;
  eyebrow: string;
  greeting?: string;
  paragraphs?: string[];
  checklist?: { heading: string; items: string[] };
  code?: { label: string; value: string; expiry: string };
  details?: { heading: string; rows: [string, string][] };
  action?: { label: string; url: string };
  note?: string;
  disclaimer: string;
};
type SecurityCodeEmailInput = { heading: string; purpose: string; otp: string; expiryMinutes: number; note: string };

// Pure presentation helpers: no transport, credentials, account or payment access.
export const escapeEmailHtml = (value: unknown) => String(value ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const httpsUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? value : null;
  } catch { return null; }
};

// All content is plain data and escaped here. Callers never supply HTML fragments.
export const renderTransactionalEmail = ({
  heading, preheader, eyebrow, greeting, paragraphs = [], checklist,
  code, details, action, note, disclaimer,
}: TransactionalEmailInput) => {
  const e = escapeEmailHtml;
  const actionUrl = action ? httpsUrl(action.url) : null;
  const body = paragraphs.map(paragraph => `<p style="margin:0 0 16px;color:#24364B;font-size:15px;line-height:25px;">${e(paragraph).replace(/\r?\n/g, "<br>")}</p>`).join("");
  const steps = checklist ? `<h2 style="margin:26px 0 14px;color:#102C4C;font-size:18px;line-height:26px;">${e(checklist.heading)}</h2><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;table-layout:fixed;border-collapse:collapse;">${checklist.items.map((item, index) => `<tr><td width="28" valign="top" style="width:28px;padding:9px 0;color:#1763AD;font-size:14px;font-weight:700;line-height:23px;">${index + 1}.</td><td valign="top" style="padding:9px 0;color:#24364B;font-size:14px;line-height:23px;overflow-wrap:anywhere;word-wrap:break-word;">${e(item)}</td></tr>`).join("")}</table>` : "";
  const otp = code ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F4F6F9" style="width:100%;margin:24px 0;border:1px solid #DEE5EE;border-radius:8px;background-color:#F4F6F9;table-layout:fixed;"><tr><td align="center" style="padding:22px 14px;"><p style="margin:0 0 10px;color:#46576B;font-size:12px;font-weight:700;line-height:18px;">${e(code.label)}</p><p class="email-code" style="margin:0;color:#102C4C;font-family:Arial,Helvetica,sans-serif;font-size:32px;font-weight:700;line-height:42px;letter-spacing:5px;overflow-wrap:anywhere;word-wrap:break-word;">${e(code.value)}</p><p style="margin:10px 0 0;color:#46576B;font-size:13px;line-height:21px;">${e(code.expiry)}</p></td></tr></table>` : "";
  const summary = details ? `<h2 style="margin:26px 0 14px;color:#102C4C;font-size:18px;line-height:26px;">${e(details.heading)}</h2><table class="email-details" aria-label="${e(details.heading)}" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F4F6F9" style="width:100%;table-layout:fixed;border:1px solid #DEE5EE;border-spacing:0;border-radius:8px;background-color:#F4F6F9;">${details.rows.map(([label, value], index) => {
    const border = index < details.rows.length - 1 ? "border-bottom:1px solid #DEE5EE;" : "";
    return `<tr><th scope="row" width="38%" align="left" valign="top" style="width:38%;padding:13px 14px;${border}color:#46576B;font-size:13px;font-weight:400;line-height:22px;word-wrap:break-word;overflow-wrap:anywhere;">${e(label)}</th><td width="62%" valign="top" style="width:62%;padding:13px 14px;${border}color:#102C4C;font-size:14px;line-height:22px;word-wrap:break-word;overflow-wrap:anywhere;word-break:break-word;white-space:pre-line;">${e(value)}</td></tr>`;
  }).join("")}</table>` : "";
  const button = action && actionUrl ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 18px;"><tr><td align="center" bgcolor="#1763AD" style="border-radius:6px;background-color:#1763AD;">
    <!--[if mso]><v:roundrect href="${e(actionUrl)}" style="height:48px;v-text-anchor:middle;width:240px;" arcsize="12%" stroke="f" fillcolor="#1763AD"><w:anchorlock/><center style="color:#FFFFFF;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;">${e(action.label)}</center></v:roundrect><![endif]-->
    <!--[if !mso]><!--><a href="${e(actionUrl)}" target="_blank" style="display:inline-block;padding:14px 24px;border:1px solid #1763AD;border-radius:6px;color:#FFFFFF;font-size:15px;font-weight:700;line-height:22px;text-align:center;text-decoration:none;mso-hide:all;">${e(action.label)}</a><!--<![endif]-->
    </td></tr></table><p style="margin:0 0 20px;color:#46576B;font-size:12px;line-height:20px;">If the button does not open, use this link:<br><a href="${e(actionUrl)}" target="_blank" style="color:#1763AD;text-decoration:underline;word-wrap:break-word;overflow-wrap:anywhere;">${e(actionUrl)}</a></p>` : "";
  const text = [
    "ITMart24", "Business Solutions & Digital Marketplace", "", heading, "",
    ...(greeting ? [greeting, ""] : []),
    ...paragraphs.flatMap(paragraph => [paragraph, ""]),
    ...(code ? [`${code.label}: ${code.value}`, code.expiry, ""] : []),
    ...(checklist ? [checklist.heading, ...checklist.items.map((item, index) => `${index + 1}. ${item}`), ""] : []),
    ...(details ? [details.heading, ...details.rows.map(([label, value]) => `${label}: ${value}`), ""] : []),
    ...(action && actionUrl ? [action.label, actionUrl, ""] : []),
    ...(note ? [note, ""] : []),
    "Need assistance? Contact support@itmart24.com.", "", "Team ITMart24",
    "https://www.itmart24.com", "support@itmart24.com", "", disclaimer,
    "© ITMart24. All rights reserved.",
  ].join("\n");
  const html = `<!doctype html>
<html lang="en" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="format-detection" content="telephone=no,date=no,address=no,email=no"><title>${e(heading)} | ITMart24</title>
<!--[if mso]><style>table,td,th,p,a,h1,h2{font-family:Arial,Helvetica,sans-serif!important;}table{border-collapse:collapse;}</style><![endif]-->
<style>@media only screen and (max-width:620px){.email-surround{padding:16px 10px!important;}.email-padding{padding-left:22px!important;padding-right:22px!important;}.email-heading{font-size:25px!important;line-height:33px!important;}.email-details td,.email-details th{padding:12px 10px!important;}}@media only screen and (max-width:360px){.email-padding{padding-left:16px!important;padding-right:16px!important;}.email-heading{font-size:23px!important;line-height:31px!important;}.email-code{font-size:28px!important;letter-spacing:4px!important;}}</style></head>
<body style="margin:0;padding:0;width:100%;background-color:#F4F6F9;color:#24364B;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${e(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F4F6F9" style="width:100%;border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt;"><tr><td class="email-surround" align="center" style="padding:36px 16px;">
<!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table class="email-container" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="width:100%;max-width:600px;table-layout:fixed;background-color:#FFFFFF;border:1px solid #DEE5EE;border-radius:12px;border-spacing:0;mso-table-lspace:0pt;mso-table-rspace:0pt;">
<tr><td class="email-padding" bgcolor="#102C4C" style="padding:26px 32px;background-color:#102C4C;border-radius:11px 11px 0 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;"><tr><td width="62" valign="middle" style="width:62px;padding-right:14px;"><img src="https://vendor.itmart24.com/assets/itmart-logo.png" alt="" width="48" height="48" border="0" style="display:block;width:48px;height:48px;border:0;"></td><td valign="middle"><p style="margin:0;color:#FFFFFF;font-size:25px;font-weight:700;line-height:31px;">ITMart24</p><p style="margin:5px 0 0;color:#D4E0EE;font-size:12px;line-height:18px;">Business Solutions &amp; Digital Marketplace</p></td></tr></table></td></tr>
<tr><td class="email-padding" style="padding:32px;word-wrap:break-word;overflow-wrap:anywhere;">
<p style="margin:0 0 8px;color:#46576B;font-size:11px;font-weight:700;line-height:18px;letter-spacing:1px;text-transform:uppercase;">${e(eyebrow)}</p>
<h1 class="email-heading" style="margin:0 0 24px;color:#102C4C;font-size:29px;font-weight:700;line-height:38px;">${e(heading)}</h1>
${greeting ? `<p style="margin:0 0 16px;color:#24364B;font-size:15px;line-height:25px;">${e(greeting)}</p>` : ""}
${body}${otp}${steps}${summary}${button}
${note ? `<p style="margin:24px 0 0;padding:16px;border-left:3px solid #1763AD;background-color:#F4F6F9;color:#46576B;font-size:13px;line-height:22px;">${e(note)}</p>` : ""}
<p style="margin:26px 0 0;color:#46576B;font-size:13px;line-height:22px;">Need assistance? Contact <a href="mailto:support@itmart24.com" style="color:#1763AD;text-decoration:underline;">support@itmart24.com</a>.</p>
<p style="margin:20px 0 0;color:#24364B;font-size:14px;line-height:23px;">Team ITMart24<br><span style="color:#46576B;font-size:12px;">Business Solutions &amp; Digital Marketplace</span></p>
</td></tr>
<tr><td class="email-padding" bgcolor="#F7F9FC" style="padding:22px 32px;border-top:1px solid #DEE5EE;background-color:#F7F9FC;border-radius:0 0 11px 11px;"><p style="margin:0 0 12px;color:#46576B;font-size:12px;line-height:20px;"><a href="https://www.itmart24.com" style="color:#1763AD;text-decoration:underline;">www.itmart24.com</a> &nbsp;|&nbsp; <a href="mailto:support@itmart24.com" style="color:#1763AD;text-decoration:underline;">support@itmart24.com</a></p><p style="margin:0 0 10px;color:#526276;font-size:12px;line-height:20px;">${e(disclaimer)}</p><p style="margin:0;color:#526276;font-size:12px;line-height:20px;">&copy; ITMart24. All rights reserved.</p></td></tr>
</table><!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
  return { text, html };
};

export const renderSecurityCodeEmail = ({ heading, purpose, otp, expiryMinutes, note }: SecurityCodeEmailInput) => renderTransactionalEmail({
  heading, eyebrow: "Account security", preheader: `${purpose} This code expires in ${expiryMinutes} minutes.`,
  paragraphs: [purpose, "Enter the following code on the page where you made the request."],
  code: { label: "Your verification code", value: otp, expiry: `This code expires in ${expiryMinutes} minutes.` },
  note,
  disclaimer: "This is an automated security email. Keep your verification code private and do not forward this message.",
});
