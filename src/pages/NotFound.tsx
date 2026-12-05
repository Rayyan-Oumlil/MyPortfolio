import { Link } from "react-router-dom";

const NotFound = () => (
  <main className="nf">
    <span className="nf-code">404</span>
    <h1>Nothing here.</h1>
    <Link to="/">Back to the portfolio</Link>
  </main>
);

export default NotFound;
