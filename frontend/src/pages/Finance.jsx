import React, { useState, useEffect } from "react";
import api from "../api";
import FinanceTable from "./FinanceTable";

function Finance({ user }) {
  const [items, setItems] = useState([]);

  const [info, setInfo] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
  });

  const [searchText, setSearchText] = useState("");
  const [filter, setFilter] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [pages, setPages] = useState(1);

  const [title, setTitle] = useState("");
  const [entryType, setEntryType] = useState("income");
  const [category, setCategory] = useState("Revenue");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");

  const [message, setMessage] = useState("");

  async function getData(p = currentPage) {
    try {
      const result = await api.get("/finance", {
        params: {
          search: searchText,
          type: filter,
          page: p,
          limit: 5,
        },
      });

      setItems(result.data.data);
      setInfo(result.data.summary);
      setPages(result.data.totalPages);

      setMessage("");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Access denied"
      );
    }
  }

  useEffect(() => {
    getData(currentPage);
  }, [currentPage, filter]);  return (
    <div>
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <div className="grid-3">
        <div className="stat-card">
          <p>Income</p>
          <h2 style={{ color: "#198754" }}>
            ${summary.totalIncome}
          </h2>
        </div>

        <div className="stat-card">
          <p>Expense</p>
          <h2 style={{ color: "#dc3545" }}>
            ${summary.totalExpense}
          </h2>
        </div>

        <div className="stat-card">
          <p>Balance</p>
          <h2>${summary.balance}</h2>
        </div>
      </div>

      <div className="card">
        <h3>Add Finance Entry</h3>

        <form
          className="form-row"
          onSubmit={addEntry}
        >
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) =>
              setTitle(e.target.value)
            }
            required
          />

          <select
            value={type}
            onChange={(e) =>
              setType(e.target.value)
            }
          >
            <option value="income">
              Income
            </option>

            <option value="expense">
              Expense
            </option>
          </select>

          <input
            type="text"
            placeholder="Category"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value)
            }
          />

          <input
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={(e) =>
              setAmount(e.target.value)
            }
            required
          />

          <input
            type="text"
            placeholder="Notes"
            value={notes}
            onChange={(e) =>
              setNotes(e.target.value)
            }
          />

          <button
            type="submit"
            className="btn"
          >
            Save
          </button>
        </form>
      </div>
      <div className="card">
        <h3>Finance Records</h3>
        <FinanceTable
          data={data}
          user={user}
          removeEntry={removeEntry}
        />
        <div className="pagination">
          <button
            className="btn btn-secondary btn-sm"
            disabled={page <= 1}
            onClick={() =>
              setPage(page - 1)
            }
          >
            Prev
          </button>
          <span>
            Page {page} of {totalPages}
          </span>

          <button
            className="btn btn-secondary btn-sm"
            disabled={page >= totalPages}
            onClick={() =>
              setPage(page + 1)
            }
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
export default Finance;