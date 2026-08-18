import React, { Fragment, useEffect, useState } from "react";
import "./Home.scss";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import Dashhead from "./Dashhead";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import LibraryAddCheckIcon from '@mui/icons-material/LibraryAddCheck';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import FIRSTLAB from '../images/FIRST LAB.png'
import {
  Autocomplete,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import SaveIcon from "@mui/icons-material/Save";
import { DataGrid, GridFooterContainer, GridPagination } from "@mui/x-data-grid";
import { useForm } from "react-hook-form";
import axios from "axios";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import moment from "moment";
import dayjs from "dayjs";
import date from "date-and-time";
import FormControl from "@mui/material/FormControl";
import _ from "lodash";
import { useHistory, useLocation } from "react-router-dom/cjs/react-router-dom.min";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "./login/Config";

function Home() {
  const [display, setDisplay] = React.useState(false);
  const [data, setData] = React.useState([]);
  const [alert, setAlert] = useState(false);
  const [selectedDate, setSelectedDate] = React.useState(dayjs());
  const [update, setUpdate] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [updatedate, setupdatedate] = React.useState(dayjs());
  const [owner, setOwner] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectmemberno, setSelectedMemberNo] = useState([]);
  const [doc, setDocNo] = React.useState("FLV-01");
  const [refNo, setRefNo] = React.useState("BS00001");
  const [category, Setcategory] = React.useState("");
  const [duplicate, setDuplicate] = useState(1);
  const [unitPrice, setUnitPrice] = useState(60);
  const [noOfSamples, setNoOfSamples] = useState("");
  const totalCost = (parseFloat(unitPrice) || 0) * (parseFloat(noOfSamples) || 0);
  const [inputValue, setInputValue] = useState('');
  const [selectedRows, setSelectedRows] = useState([])
  const [selectedData, setSelectedData] = useState([])
  const [error, setError] = useState(null);
  const history = useHistory();
  const url = process.env.REACT_APP_DEVELOPMENT;

  const handleBarcodeClick = () => {
    if (selectedRows) {
      history.push('/Barcode', { data: selectedData });
    }
  };



  // ------------------------------------------Post api here -------------------------------------------------------------

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();



  // Example: import/useState elsewhere in your component
  // const [isSubmitting, setIsSubmitting] = useState(false);
  // console.log(config.accessToken)
  const onSubmit = async (data, action) => {
    const url = `${process.env.REACT_APP_DEVELOPMENT}/api/qgl`;
    const toastBaseOptions = {
      position: "top-right",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
    };

    const baseObj = {
      userName: config?.accessToken,               // optional chaining in case location or state is undefined
      date: selectedDate,
      membership: selectmemberno?.membershipno,
      name: selectmemberno?.ownername,
      telephone: selectmemberno?.telephone,
      unitPrice: Number(unitPrice),
      noOfSamples: Number(noOfSamples),
      totalCost: totalCost,
      amount: totalCost,
      category,
      duplicate,
      doc,
      ...data, // merges data last so any fields in data can override earlier keys if needed
    };

    // Local helper to show toast errors (keeps code tidy)
    const showError = (err) => {
      const message = err?.response?.data || err?.message || "Something went wrong";
      toast.error(message, { ...toastBaseOptions, theme: "dark" });
    };

    try {
      const response = await axios.post(url, baseObj);

      // If success
      toast.success("Data added successfully", { ...toastBaseOptions, position: "top-center", theme: "light" });

      reset();
      setDuplicate(1);
      // setUnitPrice("");
      setNoOfSamples("");
    } catch (error) {
      console.error("onSubmit error:", error);
      showError(error);
    } finally {
      try {
        alldata();
      } catch (err) {
        console.warn("alldata() failed:", err);
      }
    }
  };

  // const {register,handleSubmit}=useForm();
  const handleSaveButtonClick = () => {
    // Trigger the form submission with the 'save' action
    handleSubmit((formData) => onSubmit(formData, "save"))();
  };

  const handlePrintButtonClick = () => {
    // Trigger the form submission with the 'print' action
    handleSubmit((formData) => onSubmit(formData, "print"))();
  };

  // ------------------------------------------update api here -------------------------------------------------------------

  const updateData = (e) => {
    setUpdate({ ...update, [e.target.name]: e.target.value });
    console.log(update);
  };
  const updateRow = async () => {
    const calcTotal = (parseFloat(update.unitPrice) || 0) * (parseFloat(update.noOfSamples) || 0);
    var obj = {
      date: updatedate,
      totalCost: calcTotal,
      amount: calcTotal,
      ...date,
    };

    const combinedObj = { ...update, ...obj };
    console.log(combinedObj);
    try {
      await axios
        .put(
          `${process.env.REACT_APP_DEVELOPMENT}/api/updatereceipt/${update._id}`,
          combinedObj
        )
        .then((response) => {
          console.log(response);
        });
      setShowDialog(false);
    } catch (error) {
      console.log(error);
    }
    alldata();
  };

  const getNextDocNo = (receipts) => {
    if (!receipts || !Array.isArray(receipts) || receipts.length === 0) {
      return "FLV-01";
    }

    let maxNum = 0;
    for (const item of receipts) {
      if (!item || item.doc === undefined || item.doc === null) continue;
      // Strip zero-width spaces or whitespace if any
      const docStr = String(item.doc).replace(/\u200B/g, "").trim();
      // Skip invalid or NaN strings
      if (!docStr || docStr.includes("NaN")) continue;

      // Match digits in docStr
      const match = docStr.match(/(\d+)/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num > maxNum) {
          maxNum = num;
        }
      }
    }

    const nextNum = maxNum + 1;
    return `FLV-${String(nextNum).padStart(2, "0")}`;
  };

  const getNextRefNo = (receipts) => {
    if (!receipts || !Array.isArray(receipts) || receipts.length === 0) {
      return "BS00001";
    }

    let maxNum = 0;
    for (const item of receipts) {
      if (!item || !item.referenceNo) continue;
      const refStr = String(item.referenceNo).trim();
      const match = refStr.match(/BS(\d+)/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num > maxNum) {
          maxNum = num;
        }
      }
    }

    const nextNum = maxNum + 1;
    return `BS${String(nextNum).padStart(5, "0")}`;
  };

  const alldata = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_DEVELOPMENT}/api/getreceipt`);
      if (response.data && Array.isArray(response.data)) {
        setDocNo(getNextDocNo(response.data));
        setRefNo(getNextRefNo(response.data));
        let arr = response.data.map((item, index) => ({
          ...item,
          id: index + 1,
        }));
        setData(arr);
      } else {
        setDocNo("FLV-01");
        setRefNo("BS00001");
      }
    } catch (error) {
      console.error("alldata error:", error);
      setDocNo("FLV-01");
      setRefNo("BS00001");
    }
  };

  // console.log(data,'here i am cheack the data')

  // ------------------------------------------Delete api here -------------------------------------------------------------

  const deleteRow = async (update) => {
    try {
      await axios
        .delete(
          `${process.env.REACT_APP_DEVELOPMENT}/api/deletereceipt/${update._id}`,
          update
        )
        .then((response) => {
          console.log(response.data);
        });
      setAlert(false);
    } catch (error) {
      console.log(error);
    }
    alldata();
  };

  // ------------------------------------------Click print  api here -------------------------------------------------------------

  const clickPrintIcon = () => {
    history.push("/Receiptpdf", { data: selectedData });
  };
  // ------------------------------------------Mulitplel print functionaltiy -------------------------------------------------------------
  const handleSelectionModelChange = (ids) => {
    // Filter data based on selected IDs
    const selecterowdData = data.filter(row => ids.includes(row._id));
    setSelectedData(selecterowdData);
    setSelectedRows(ids);
    console.log(selectedData, "Data"); // Logs the selected row data
    console.log(selectedRows, "row"); // Logs the selected row data

  }
  // ------------------------------------------Membership owner code  api here -------------------------------------------------------------

  const handleInputChange = async (event, newInputValue) => {
    setInputValue(newInputValue);

    if (newInputValue.length > 0) {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`${url}/api/autocompleteMembers?q=${newInputValue}`);
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const data = await response.json();
        setOwner(data);
      } catch (error) {
        console.error('Error calling API:', error);
        setError('An error occurred while fetching data');
      } finally {
        setLoading(false);
      }
    } else {
      setOwner([]);
      setLoading(false);
      setError(null);
    }
  };

  useEffect(() => {
    alldata();
    // deleteRow();
  }, []);
  // ====================================================================Category select Code Here ======================================
  const handleChange = (event) => {
    Setcategory(event.target.value);
  };
  // ====================================================================Cheack Boxd selection Delete row  Code Here ======================================

  const handleDeleteRow = async (selectedRows) => {
    try {
      await axios.delete(`${url}/api/deletereceipts/${selectedRows}`
      ).then(response => console.log(response.data))
      alldata();
      setAlert(false)
    } catch (error) {
      console.log(error);
    }
  };

  // ======================================Data Grid Cloumn=================================================================

  const columns = [
    { field: "id", headerName: "ID", width: 50, renderCell: (param) => param.row.isBatchSummary ? "" : param.value },
    {
      field: "doc",
      headerName: "Doc",
      width: 140,
      renderCell: (param) => param.row.isBatchSummary ? (
        <span style={{ fontWeight: "bold", color: "#1e40af", backgroundColor: "#e0f2fe", padding: "4px 8px", borderRadius: "4px" }}>
          {param.value}
        </span>
      ) : param.value
    },
    {
      field: "referenceNo",
      headerName: "Ref No",
      width: 130,
      renderCell: (param) => param.row.isBatchSummary ? "" : param.value
    },
    {
      headerName: "Date",
      field: "date",
      width: 130,
      renderCell: (param) => param.row.isBatchSummary ? "" : (param.value ? moment.parseZone(param.value).local().format("DD/MM/YYYY") : ""),
    },
    {
      field: "name",
      headerName: "Name",
      width: 220,
      renderCell: (param) => param.row.isBatchSummary ? (
        <strong style={{ color: "#334155" }}>{param.value}</strong>
      ) : param.value
    },
    { field: "membership", headerName: "Membership", width: 130, renderCell: (param) => param.row.isBatchSummary ? "" : param.value },
    { field: "telephone", headerName: "Tele Phone", width: 130, renderCell: (param) => param.row.isBatchSummary ? "" : param.value },
    {
      field: "unitPrice",
      headerName: "Unit Price",
      width: 130,
      renderCell: (param) => {
        if (param.row.isBatchSummary) {
          return (
            <span style={{ fontWeight: "bold", color: "#15803d", backgroundColor: "#dcfce7", padding: "4px 10px", borderRadius: "4px", border: "1px solid #86efac", fontSize: "0.95rem" }}>
              {param.value !== undefined && param.value !== null && param.value !== "" ? `${Number(param.value).toLocaleString()} QR` : "-"}
            </span>
          );
        }
        return param.value !== undefined && param.value !== null && param.value !== "" ? `${param.value} QR` : "-";
      }
    },
    {
      field: "noOfSamples",
      headerName: "No. of Samples",
      width: 135,
      renderCell: (param) => param.row.isBatchSummary ? (
        <strong style={{ color: "#0f172a" }}>{param.value ? `${param.value.toLocaleString()} Samples` : "-"}</strong>
      ) : (param.value !== undefined && param.value !== null && param.value !== "" ? param.value : "-")
    },
    { field: "cash", headerName: "Payment Method", width: 130, renderCell: (param) => param.row.isBatchSummary ? "" : param.value },
    { field: "being", headerName: "Being", width: 130, renderCell: (param) => param.row.isBatchSummary ? "" : param.value },
    { field: "category", headerName: "Category", width: 130, renderCell: (param) => param.row.isBatchSummary ? "" : param.value },
    {
      title: "Action",
      field: "Action",
      width: 100,
      renderCell: (param) => param.row.isBatchSummary ? null : (
        <Fragment>
          <Button onClick={() => setShowDialog(true)}>
            <EditIcon />
          </Button>
        </Fragment>
      ),
    },
    {
      title: "Delete",
      field: "Delete",
      width: 100,
      renderCell: (param) => param.row.isBatchSummary ? null : (
        <Fragment>
          <Button color="error" onClick={() => setAlert(true)}>
            <DeleteIcon />
          </Button>
        </Fragment>
      ),
    },
  ];

  const processDataWithBatchTotals = (dataList) => {
    if (!dataList || dataList.length === 0) return [];
    const result = [];
    let currentGroupKey = null;
    let currentGroupRows = [];

    const flushGroup = () => {
      if (currentGroupRows.length > 0) {
        currentGroupRows.forEach((row) => result.push(row));
        const baseDoc = currentGroupKey;
        const firstRow = currentGroupRows[0];
        const unitPriceVal = Number(firstRow.unitPrice) || 0;
        const samplesVal = Number(firstRow.noOfSamples) || 0;
        const subtotalAmount =
          firstRow.totalCost !== undefined && firstRow.totalCost !== null
            ? Number(firstRow.totalCost)
            : firstRow.amount !== undefined && firstRow.amount !== null
            ? Number(firstRow.amount)
            : unitPriceVal * samplesVal;

        result.push({
          _id: `batch-total-${baseDoc}-${Math.random()}`,
          isBatchSummary: true,
          doc: `${baseDoc} (Subtotal)`,
          name:
            currentGroupRows.length === 1
              ? `Subtotal (1 Receipt)`
              : `Subtotal (${currentGroupRows.length} Duplicate Receipts)`,
          unitPrice: subtotalAmount,
          noOfSamples: samplesVal,
        });
        currentGroupRows = [];
      }
    };

    dataList.forEach((item) => {
      if (item.isBatchSummary) return;
      const baseDoc = item.doc ? String(item.doc).split("/")[0] : "";
      if (baseDoc && baseDoc === currentGroupKey) {
        currentGroupRows.push(item);
      } else {
        flushGroup();
        currentGroupKey = baseDoc;
        currentGroupRows = [item];
      }
    });

    flushGroup();
    return result;
  };

  // ====*******************************************************************************End*************************************************************************************************************************************************************
  // console.log(doc, "this is Doc NO"); 
  return (
    <div className="row">
      <div className="col-xs-12 col-sm-12 col-md-2 col-lg-2 col-xl-2">
        <Dashhead id={1} display={display} />
      </div>

      <div
        className="col-xs-12 col-sm-12 col-md-10 col-lg-10 col-xl-10 dashboard-container"
        onClick={() => display && setDisplay(false)}
      >
        <span className="iconbutton display-mobile">
          <IconButton
            size="large"
            aria-label="Menu"
            onClick={() => setDisplay(true)}
          >
            <MenuIcon fontSize="inherit" />
          </IconButton>
        </span>
        <div className="container">
          {/* Thsi Diloag box for Delete Alert  */}
          <Container>
            {alert && (
              <Dialog open={alert} style={{ height: 600 }}>
                <DialogTitle>Delete Row</DialogTitle>
                <DialogContent>
                  <DialogContentText id="alert-dialog-description">
                    Are You sure You want to delete this.
                  </DialogContentText>
                </DialogContent>
                <DialogActions>
                  <Button variant="contained" onClick={() => deleteRow(update)}>
                    Yes
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={() => {
                      setAlert(false);
                    }}
                  >
                    Cancel
                  </Button>
                </DialogActions>
              </Dialog>
            )}
            {/* this is multple row data detel  */}
            {alert && (
              <Dialog open={alert} style={{ height: 600 }}>
                <DialogTitle>Delete Row</DialogTitle>
                <DialogContent>
                  <DialogContentText id="alert-dialog-description">
                    Are You sure You want to delete this.
                  </DialogContentText>
                </DialogContent>
                <DialogActions>
                  <Button variant="contained" onClick={() => handleDeleteRow(selectedRows)}>
                    Yes
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={() => {
                      setAlert(false);
                    }}
                  >
                    Cancel
                  </Button>
                </DialogActions>
              </Dialog>
            )}

            {/* This Dialog box is update  */}
            {update && (
              <Dialog open={showDialog} style={{ height: 600 }}>
                <DialogTitle>Update Data</DialogTitle>
                <DialogContent>
                  <form>
                    <div className="row "></div>
                    <div className="row  ">
                      <div className="col ">
                        <TextField
                          id="outlined-basic"
                          sx={{ width: 230 }}
                          label="Doc No"
                          variant="outlined"
                          name="doc"
                          InputProps={{
                            readOnly: true, // Makes it readonly
                          }}
                          value={update.doc}
                          onChange={updateData}
                          required
                        />
                      </div>
                      <div className="col ">
                        <TextField
                          id="outlined-basic"
                          sx={{ width: 230 }}
                          label="Ref No"
                          variant="outlined"
                          name="referenceNo"
                          InputProps={{
                            readOnly: true,
                          }}
                          value={update.referenceNo || ""}
                          onChange={updateData}
                        />
                      </div>
                      <div className="col ">
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                          <DatePicker
                            name="date"
                            sx={{ width: 230 }}
                            label="Date"
                            format="DD/MM/YYYY"
                            value={dayjs(update.date)}
                            onChange={(newValue) => {
                              setupdatedate(newValue);
                            }}
                            renderInput={(params) => (
                              <TextField name="date" {...params} />
                            )}
                          />
                        </LocalizationProvider>
                      </div>
                    </div>
                    <div className="row my-3 ">
                      <div className="col ">
                        <TextField
                          id="outlined-basic"
                          sx={{ width: 500 }}
                          label="Membership No"
                          variant="outlined"
                          type="text"
                          required
                          name="membership"
                          value={update.membership}
                          onChange={updateData}
                        />
                      </div>
                    </div>
                    <div className="row my-3 ">
                      <div className="col ">
                        <TextField
                          id="outlined-basic"
                          sx={{ width: 500 }}
                          label="Received From Mr/Mrs"
                          variant="outlined"
                          name="name"
                          value={update.name}
                          onChange={updateData}
                          required
                        />
                      </div>
                    </div>
                    <div className="row my-3 ">
                      <div className="col ">
                        <TextField
                          id="outlined-basic"
                          sx={{ width: 500 }}
                          label="TelePhone"
                          variant="outlined"
                          name="telephone"
                          value={update.telephone}
                          onChange={updateData}
                          required
                        />
                      </div>
                    </div>
                    <div className="row my-3 align-items-center" style={{ maxWidth: 500 }}>
                      <div className="col-4 pe-1">
                        <TextField
                          id="edit-unit-price"
                          label="Unit Price"
                          variant="outlined"
                          fullWidth
                          required
                          name="unitPrice"
                          value={update.unitPrice !== undefined ? update.unitPrice : ""}
                          onChange={(e) => {
                            const val = e.target.value.replace(/[^0-9.]/g, '');
                            const newTotal = (parseFloat(val) || 0) * (parseFloat(update.noOfSamples) || 0);
                            setUpdate({ ...update, unitPrice: val, totalCost: newTotal, amount: newTotal });
                          }}
                          InputProps={{
                            endAdornment: <InputAdornment position="end">QR</InputAdornment>,
                          }}
                        />
                      </div>
                      <div className="col-4 px-1">
                        <TextField
                          id="edit-no-of-samples"
                          label="No. of Samples"
                          variant="outlined"
                          fullWidth
                          required
                          name="noOfSamples"
                          value={update.noOfSamples !== undefined ? update.noOfSamples : ""}
                          onChange={(e) => {
                            const val = e.target.value.replace(/[^0-9]/g, '');
                            const newTotal = (parseFloat(update.unitPrice) || 0) * (parseInt(val, 10) || 0);
                            setUpdate({ ...update, noOfSamples: val, totalCost: newTotal, amount: newTotal });
                          }}
                        />
                      </div>
                      <div className="col-4 ps-1">
                        <TextField
                          id="edit-total-cost"
                          label="Total Cost"
                          variant="outlined"
                          fullWidth
                          focused
                          color="success"
                          name="totalCost"
                          value={`${(parseFloat(update.unitPrice) || 0) * (parseFloat(update.noOfSamples) || 0)} QR`}
                          InputProps={{
                            readOnly: true,
                            style: {
                              fontWeight: "bold",
                              color: "#166534",
                              backgroundColor: "#f0fdf4",
                            },
                          }}
                        />
                      </div>
                    </div>

                    <div className="row my-3 ">
                      <div className="col ">
                        <TextField
                          id="outlined-basic"
                          sx={{ width: 500 }}
                          label="category"
                          variant="outlined"
                          type="text"
                          required
                          name="category"
                          value={update.category}
                          onChange={updateData}
                        />
                      </div>
                    </div>
                    <div className="row my-3 ">
                      <div className="col ">
                        <TextField
                          id="outlined-basic"
                          sx={{ width: 500 }}
                          label="Cash"
                          variant="outlined"
                          // type="number"
                          required
                          name="cash"
                          value={update.cash}
                          onChange={updateData}
                        />
                      </div>
                    </div>
                    <div className="row my-3 ">
                      <div className="col ">
                        <TextField
                          id="outlined-basic"
                          sx={{ width: 500 }}
                          label="Being for"
                          variant="outlined"
                          name="being"
                          value={update.being}
                          onChange={updateData}
                        />
                      </div>
                    </div>
                  </form>
                </DialogContent>
                <DialogActions>
                  <Button type="submit" variant="contained" onClick={updateRow}>
                    Update
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={() => {
                      setShowDialog(false);
                    }}
                  >
                    Cancel
                  </Button>
                </DialogActions>
              </Dialog>
            )}
          </Container>
          <ToastContainer />
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="row">
              <div className='col-12'>
                <img src={FIRSTLAB} alt="Logo" />

              </div>
            </div>
            <div className="row my-3 ">
              <div className="col ">
                <TextField
                  id="outlined-basic"
                  sx={{ width: 230 }}
                  label="Doc No"
                  value={doc}
                  variant="outlined"
                  onChange={(e) => {
                    setDocNo(e.target.value);
                  }}
                  InputProps={{
                    readOnly: true, // Makes it readonly
                  }}
                  required
                />
              </div>
              <div className="col ">
                <TextField
                  id="ref-no-form"
                  sx={{ width: 230 }}
                  label="Ref No"
                  value={refNo}
                  variant="outlined"
                  InputProps={{
                    readOnly: true, // Makes it readonly
                  }}
                />
              </div>
              <div className="col ">
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    sx={{ width: 230 }}
                    label="Date"
                    value={selectedDate}
                    onChange={(newValue) => {
                      setSelectedDate(newValue);
                    }}
                    required
                    renderInput={(params) => (
                      <TextField name="date" {...params} />
                    )}
                  />
                </LocalizationProvider>
              </div>
            </div>
            <div className="row my-3 ">
              <div className="col ">
                <Autocomplete
                  disablePortal
                  id="combo-box-demo"
                  options={owner}
                  onChange={(event, newValue) => {
                    setSelectedMemberNo(newValue);
                  }}
                  getOptionLabel={(ownerName) =>
                    `${ownerName.membershipno} ${ownerName.ownername}`
                  }
                  inputValue={inputValue}
                  onInputChange={handleInputChange}
                  loading={loading}
                  sx={{ width: 500 }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Select Membership No"
                      required
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {loading && <span>Loading...</span>}
                            {params.InputProps.endAdornment}
                          </>
                        ),
                      }}
                    />
                  )}
                />

              </div>
            </div>
            <div className="row my-3 ">
              <div className="col ">
                <Autocomplete
                  disablePortal
                  id="combo-box-demo"

                  disabled
                  getOptionLabel={(ownerName) => `${ownerName.ownername}`}
                  value={selectmemberno ? selectmemberno : { ownername: "" }}
                  options={owner}
                  sx={{ width: 500 }}
                  renderInput={(params) => (
                    <TextField {...params} label="Owner Name" />
                  )}
                />
              </div>
            </div>
            <div className="row my-3 ">
              <div className="col ">
                <Autocomplete
                  disablePortal
                  id="combo-box-demo"

                  disabled
                  getOptionLabel={(ownerName) => `${ownerName.telephone}`}
                  value={selectmemberno ? selectmemberno : { telephone: "" }}
                  options={owner}
                  sx={{ width: 500 }}
                  renderInput={(params) => (
                    <TextField {...params} label="Tele phone" />
                  )}
                />
              </div>
            </div>
            <div className="row my-3 ">
              <div className="col ">
                <FormControl sx={{ width: 500 }}>
                  <InputLabel id="demo-simple-select-label">
                    category
                  </InputLabel>
                  <Select
                    labelId="demo-simple-select-label"
                    id="demo-simple-select"
                    value={category}
                    label="category"
                    onChange={handleChange}
                  >
                    <MenuItem value="Private">Private</MenuItem>
                    <MenuItem value="Blood parasite">Blood parasite</MenuItem>
                    <MenuItem value="Committee">Committee</MenuItem>
                    <MenuItem value="CBC+Biochemistry">CBC+Biochemistry</MenuItem>
                  </Select>
                </FormControl>
              </div>
            </div>
            <div className="row my-3 align-items-center" style={{ maxWidth: 500 }}>
              <div className="col-4 pe-1">
                <TextField
                  id="create-unit-price"
                  label="Unit Price"
                  variant="outlined"
                  fullWidth
                  required
                  autoComplete="off"
                  value={unitPrice}

                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9.]/g, '');
                    setUnitPrice(value);
                  }}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">QR</InputAdornment>,
                    readOnly: true,
                  }}
                />
              </div>
              <div className="col-4 px-1">
                <TextField
                  id="create-no-of-samples"
                  label="No. of Samples"
                  variant="outlined"
                  fullWidth
                  required
                  autoComplete="off"
                  value={noOfSamples}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, '');
                    setNoOfSamples(value);
                  }}
                />
              </div>
              <div className="col-4 ps-1">
                <TextField
                  id="create-total-cost"
                  label="Total Cost"
                  variant="outlined"
                  fullWidth
                  focused
                  color="success"
                  value={`${totalCost} QR`}
                  InputProps={{
                    readOnly: true,
                    style: {
                      fontWeight: "bold",
                      color: "#166534",
                      backgroundColor: "#f0fdf4",
                    },
                  }}
                />
              </div>
            </div>
            <div className="row my-3 ">
              <div className="col">
                <TextField
                  id="outlined-basic"
                  sx={{ width: 500 }}
                  value="ATM"
                  label="Payment Method"
                  variant="outlined"
                  required
                  // {...register("cash")}

                  {...register("cash", { required: true })}
                />
              </div>
            </div>
            <div className="row my-3 ">
              <div className="col ">
                <TextField
                  id="outlined-basic"
                  sx={{ width: 500 }}
                  label="Being for"
                  variant="outlined"
                  // type="number"
                  required
                  // {...register("being")}

                  {...register("being", { required: true })}
                />
              </div>
            </div>
            <div className="row my-3 ">
              <div className="col ">
                <TextField
                  id="outlined-basic"
                  sx={{ width: 230 }}
                  label="Duplicate"
                  variant="outlined"
                  required
                  {...register('duplicate', { required: "This field is required", min: 1 })}
                  error={!!errors.duplicate}
                  helperText={errors.duplicate ? errors.duplicate.message : ''}
                  value={duplicate}
                  onChange={(e) => {
                    const value = parseInt(e.target.value, 10);
                    // if (value >= 1 || e.target.value === "") {
                    //   setDuplicate(e.target.value);
                    // }
                    // Allow only empty string or numbers between 1 and 30
                    if ((value >= 1 && value <= 30) || e.target.value === "") {
                      setDuplicate(e.target.value);
                    }
                  }}
                  // inputProps={{ min: 1 }}
                  inputProps={{ min: 1, max: 30 }}
                  autoComplete="off"
                />
              </div>
            </div>
            <Stack
              spacing={2}
              direction="row"
              marginBottom={2}
              justifyContent="center"
            >
              <Button
                variant="contained"
                color="success"
                onClick={handleSaveButtonClick}
              >
                {" "}
                <SaveIcon className="mr-1" /> Save Form
              </Button>
            </Stack>
          </form>
          <div
            style={{ textAlign: "left", position: "relative", bottom: "35px" }}
          >
            {/* <Button variant="contained" onClick={handlePrintButtonClick}>
              <PrintIcon className="mr-1" /> Print Form
            </Button> */}
          </div>
        </div>
        <div className="my-3">
          {config.accessToken === "M.Radwan" ? <Button variant="contained" color="error" disabled={selectedRows.length === 0} onClick={() => setAlert(true)}> Delete Rows  <DeleteIcon /></Button> : ""}

          <Button variant="contained" color="success" disabled={selectedData.length === 0} className="mx-5" onClick={() => clickPrintIcon()}> select Pritn <LibraryAddCheckIcon className="mx-2" /></Button>
          {/* <Button variant="contained" disabled={selectedData.length === 0} className="" onClick={handleBarcodeClick}> select Barcode <QrCode2Icon className="mx-2" /></Button> */}
        </div>

        <div style={{ height: 480, width: "100%" }}>
          <DataGrid
            rows={processDataWithBatchTotals(data)}
            columns={columns}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 10 },
              },
            }}
            pageSizeOptions={[5, 10, 20, 50]}
            onRowClick={(item) => !item.row.isBatchSummary && setUpdate(item.row)}
            checkboxSelection
            getRowId={(row) => row._id}
            onSelectionModelChange={handleSelectionModelChange}
            components={{
              Footer: () => {
                const seenDocs = new Set();
                const displayRows = (data || []).filter(r => {
                  if (r.isBatchSummary) return false;
                  const baseDoc = r.doc ? String(r.doc).replace(/\u200B/g, '').split('/')[0] : r._id;
                  if (seenDocs.has(baseDoc)) return false;
                  seenDocs.add(baseDoc);
                  return true;
                });
                const totalSamples = displayRows.reduce((acc, row) => acc + (Number(row.noOfSamples) || 0), 0);
                const totalCostSum = displayRows.reduce(
                  (acc, row) =>
                    acc +
                    (row.totalCost !== undefined && row.totalCost !== null
                      ? Number(row.totalCost)
                      : row.amount !== undefined && row.amount !== null
                      ? Number(row.amount)
                      : (Number(row.unitPrice || 0) * Number(row.noOfSamples || 0))),
                  0
                );

                return (
                  <GridFooterContainer style={{ display: "flex", flexDirection: "column", alignItems: "stretch", padding: 0, borderTop: "2px solid #cbd5e1" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "10px 16px",
                        backgroundColor: "#f8fafc",
                        width: "100%",
                        boxSizing: "border-box"
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <span style={{ backgroundColor: "#1e293b", color: "#fff", padding: "4px 10px", borderRadius: "4px", fontWeight: "bold", fontSize: "0.85rem" }}>
                          Grand Total
                        </span>
                        <span style={{ color: "#64748b", fontWeight: "600", fontSize: "0.9rem" }}>
                          ({displayRows.length} {displayRows.length === 1 ? "receipt" : "receipts"})
                        </span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
                        <div>
                          <span style={{ color: "#475569", fontWeight: "600", marginRight: "6px" }}>No. of Samples:</span>
                          <span style={{ backgroundColor: "#e2e8f0", color: "#0f172a", fontWeight: "bold", padding: "4px 10px", borderRadius: "4px" }}>
                            {totalSamples.toLocaleString()} Samples
                          </span>
                        </div>
                        <div>
                          <span style={{ color: "#475569", fontWeight: "600", marginRight: "6px" }}>Total Cost:</span>
                          <span style={{ backgroundColor: "#dcfce7", color: "#15803d", fontWeight: "bold", padding: "4px 12px", borderRadius: "4px", border: "1px solid #bbf7d0" }}>
                            {totalCostSum.toLocaleString()} QR
                          </span>
                        </div>
                      </div>
                    </div>
                    <GridPagination />
                  </GridFooterContainer>
                );
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default Home;
