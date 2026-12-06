export const metadata = { title: "Privacy" };
export default function Privacy() {
  return (<>
    <section className="hero"><h1>Privacy</h1></section>
    <div className="card small">
      <p>We count page views ourselves (page path and time only, no cookies, no tracking pixels).</p>
      <p>If you join the newsletter, your email is stored with our email provider (Resend) only to send you the newsletter. Every email has an unsubscribe link.</p>
      <p>Suggestions and sponsor inquiries are stored so we can review and reply to them. We never sell your data.</p>
      <p>Some outbound links go through /go/ so we can count clicks; some are affiliate links.</p>
    </div>
  </>);
}
