import './ImageFrame.css';

export default function ImageFrame({ children, className = '' }) {
  return <div className={['imgframe', className].filter(Boolean).join(' ')}>{children}</div>;
}
