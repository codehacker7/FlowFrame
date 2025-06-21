import EpicInputForm from "@/components/Epic/EpicInputForm.jsx";
import { fetchAIEpic } from "@/redux/slices/aiEpicSlice.js";
import Tasks from "@/pages/Tasks.jsx";
import { useState } from "react";
import { useDispatch } from "react-redux";

const EpicGenerator = () => {
  const [showResults, setShowResults] = useState(false);
  const dispatch = useDispatch();

  const handleTasksGenerated = async () => {
    setTimeout(() => setShowSuccess(false), 3000);
    await dispatch(fetchAIEpic()).unwrap();
    setShowResults(true);
  };

  return (
    <div className="min-h-screen pt-5">
      <EpicInputForm onTasksGenerated={handleTasksGenerated} />
      {showResults && <Tasks />}
    </div>
  );
};

export default EpicGenerator;
