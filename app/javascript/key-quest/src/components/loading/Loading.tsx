import CircularProgress from "@mui/material/CircularProgress";
import "./loading.sass";

const Loading = () => {
  return (
    <div className="loading-screen">
      <div className="loading-screen__radar">
        <CircularProgress size={78} />
      </div>
      <p className="screen-eyebrow">Calibrating navigation</p>
      <strong>Preparing your mission</strong>
    </div>
  );
};

export default Loading;
