import './Button.css';

export default function Button({ children, solid = false, className = '', ...props }) {
  const classes = ['btn', solid && 'btn-solid', className].filter(Boolean).join(' ');
  return <a className={classes} {...props}>{children}<span className="arrow" /></a>;
}
