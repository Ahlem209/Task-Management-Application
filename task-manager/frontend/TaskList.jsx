import { useEffect, useState } from "react";
import axios from "axios";

const TaskList = () => {
  const [tasks, setTasks] = useState([]);

  // Step 5
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("");

  // fetch tasks + filter/sort/search
  const fetchTasks = async () => {
    const token = localStorage.getItem("token");

    const { data } = await axios.get(
      "http://localhost:5000/api/tasks",
      {
        params: { status, search, sort },
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setTasks(data);
  };

  useEffect(() => {
    fetchTasks();
  }, [status, search, sort]);


  // ancien code (garde-le)
  const updateTask = async (id, updatedData) => {
    const token = localStorage.getItem("token");

    await axios.put(
      `http://localhost:5000/api/tasks/${id}`,
      updatedData,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    fetchTasks();
  };


  const deleteTask = async (id) => {
    const token = localStorage.getItem("token");

    await axios.delete(
      `http://localhost:5000/api/tasks/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    fetchTasks();
  };


  return (
    <div>

      <input
        placeholder="Search tasks"
        onChange={(e)=>setSearch(e.target.value)}
      />

      <select onChange={(e)=>setStatus(e.target.value)}>
        <option value="">All</option>
        <option value="Pending">Pending</option>
        <option value="Completed">Completed</option>
      </select>

      <select onChange={(e)=>setSort(e.target.value)}>
        <option value="">Default</option>
        <option value="deadline">Deadline</option>
        <option value="recent">Recent</option>
      </select>


      {tasks.map((task)=>(
        <div key={task._id}>
          <h3>{task.title}</h3>

          <>
            <button
              onClick={() =>
                updateTask(task._id,{ title:"New Title" })
              }
            >
              Edit
            </button>

            <button
              onClick={() => deleteTask(task._id)}
            >
              Delete
            </button>
          </>
        </div>
      ))}

    </div>
  );
};

export default TaskList;