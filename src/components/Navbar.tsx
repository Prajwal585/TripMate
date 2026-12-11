import { NavLink } from 'react-router'

function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-content">
        <span className="brand">TripMate</span>
        <nav aria-label="Main">
          <NavLink to="/" end>
            Expenses
          </NavLink>
          <NavLink to="/expenses/new">Add expense</NavLink>
        </nav>
      </div>
    </header>
  )
}

export default Navbar
