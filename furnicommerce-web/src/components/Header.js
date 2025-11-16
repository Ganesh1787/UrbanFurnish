/**
 * Simple header component
 *
 * Props:
 * - `title` (string): text to show in header
 *
 * Returns a small header element displaying the title prop.
 */
const Header = (props) => {
  return (
    <div>
      <h3 className="title">{props.title}</h3>
    </div>
  )
}

Header.defaultProps = {
  title: '',
}

export default Header
