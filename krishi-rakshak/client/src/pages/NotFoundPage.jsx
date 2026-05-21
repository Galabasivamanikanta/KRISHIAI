import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <section className="page-shell">
      <h2>Page not found</h2>
      <p>We could not find the page you were looking for.</p>
      <p>
        <Link to="/">Return to home</Link>
      </p>
    </section>
  );
}

export default NotFoundPage;
