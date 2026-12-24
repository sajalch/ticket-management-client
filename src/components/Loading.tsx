import { createPortal } from "react-dom";
import "../styles/loading.css";

const Loading = () => {
  return createPortal(
    <div className="loading-overlay">
      <div className="loading-content">
        <div className="spinner" />
        <span>Loading...</span>
      </div>
    </div>,
    document.body
  );
};

export default Loading;
