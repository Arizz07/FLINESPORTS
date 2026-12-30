import escapeHtml from '../escapeHtml.js';

const resetPasswordTemplate = ({name,link}) => `
<div>
<h2>Hello ${escapeHtml(name)}</h2>

<p>Click below to reset your password:</p>

<a href="${escapeHtml(link)}">
Reset Password
</a>

<p>This link expires in 15 minutes.</p>
</div>
`

export default resetPasswordTemplate