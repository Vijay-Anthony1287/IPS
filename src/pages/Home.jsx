import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="home">
      <header className="hero">
        <h1>Indian Pioneer Service</h1>
        <p>Connecting citizens with volunteers and skilled professionals</p>
        {!user && (
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-primary">Get Started</Link>
            <Link to="/login" className="btn btn-secondary">Login</Link>
          </div>
        )}
      </header>
      
      <section className="features">
        <div className="feature">
          <h3>Request Services</h3>
          <p>Submit requests for electrical, plumbing, technical, and other services</p>
        </div>
        <div className="feature">
          <h3>Become a Volunteer</h3>
          <p>Register as a volunteer and help your community</p>
        </div>
        <div className="feature">
          <h3>Community Projects</h3>
          <p>Participate in community development activities</p>
        </div>
      </section>
    </div>
  );
};

export default Home;
