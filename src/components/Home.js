import React, { Fragment, useEffect, useState } from "react";
import "./Home.scss";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import Dashhead from "./Dashhead";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import LibraryAddCheckIcon from '@mui/icons-material/LibraryAddCheck';
import QrCode2Icon from '@mui/icons-material/QrCode2';

import {
  Autocomplete,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import SaveIcon from "@mui/icons-material/Save";
import { DataGrid } from "@mui/x-data-grid";
import { useForm } from "react-hook-form";
import axios from "axios";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import moment from "moment";
import dayjs from "dayjs";
import date from "date-and-time";
import FormControl from "@mui/material/FormControl";
import { useHistory } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "./login/Config";
import { io } from "socket.io-client";

function Home() {
  const [display, setDisplay] = React.useState(false);
  const [data, setData] = React.useState([]);
  const [alert, setAlert] = useState(false);
  const [selectedDate, setSelectedDate] = React.useState(dayjs());
  const [update, setUpdate] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [updatedate, setupdatedate] = React.useState(dayjs());
  const [updateMicrochip, setupdateMicrochip] = React.useState();
  const [owner, setOwner] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectmemberno, setSelectedMemberNo] = useState([]);
  const [microchip, setMicrochip] = useState([]);
  const [doc, setDocNo] = React.useState(0);
  const [category, Setcategory] = React.useState("");
  const [duplicate, setDuplicate] = useState(1);
  const [inputValue, setInputValue] = useState('');
  const [selectedRows, setSelectedRows] = useState([])
  const [selectedData, setSelectedData] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  if (error) { console.debug("Autofill state:", error); }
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

  const onSubmit = async (data, action) => {
    if (isSubmitting) return;
    setIsSubmitting(true);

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
      userName: config?.accessToken,
      date: selectedDate,
      membership: selectmemberno?.membershipno,
      name: selectmemberno?.ownername,
      telephone: selectmemberno?.telephone,
      microchip,
      category,
      duplicate,
      doc,
      ...data,
    };

    const showError = (err) => {
      const message = err?.response?.data || err?.message || "Something went wrong";
      toast.error(message, { ...toastBaseOptions, theme: "dark" });
    };

    try {
      const response = await axios.post(url, baseObj);

      if (response.data?.isReassigned) {
        toast.info(
          `Document Number ${response.data.requestedDoc} is already in use. The documents have been created under Document Number ${response.data.assignedDoc}.`,
          { ...toastBaseOptions, position: "top-center", theme: "dark", autoClose: 7000 }
        );
      } else {
        toast.success("Data added successfully", { ...toastBaseOptions, position: "top-center", theme: "light" });
      }

      reset();
      setDuplicate(1);
    } catch (error) {
      console.error("onSubmit error:", error);
      showError(error);
    } finally {
      setIsSubmitting(false);
      try {
        alldata();
      } catch (err) {
        console.warn("alldata() failed:", err);
      }
    }
  };

  const handleSaveButtonClick = () => {
    if (isSubmitting) return;
    handleSubmit((formData) => onSubmit(formData, "save"))();
  };



  // ------------------------------------------update api here -------------------------------------------------------------

  const updateData = (e) => {
    setUpdate({ ...update, [e.target.name]: e.target.value });
    console.log(update);
  };
  const updateRow = async () => {
    var obj = {
      date: updatedate,
      microchip: updateMicrochip,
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

  // ------------------------------------------Get api here -------------------------------------------------------------

  const alldata = async () => {
    try {
      await axios
        .get(`${process.env.REACT_APP_DEVELOPMENT}/api/getreceipt`)
        .then((response) => {
          const receipts = Array.isArray(response.data) ? response.data : [];

          // Prepare rows for the grid
          const arr = receipts.map((item, index) => ({
            ...item,
            id: index + 1,
          }));
          setData(arr);

          // Compute next Doc number robustly: max existing numeric doc + 1 (defaults to 1)
          const maxDoc = receipts.reduce((max, r) => {
            const n = parseInt(r?.doc, 10);
            return Number.isFinite(n) ? Math.max(max, n) : max;
          }, 0);
          setDocNo(maxDoc + 1);
        });
    } catch (error) {
      console.log(error);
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

    const socket = io(url, {
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      alldata();
    });

    socket.on("receiptCreated", (eventData) => {
      const newReceipts = eventData?.receipts || [];
      if (newReceipts.length > 0) {
        setData((prevData) => {
          const existingIds = new Set(prevData.map((r) => r._id));
          const toAdd = newReceipts.filter((r) => !existingIds.has(r._id));
          if (toAdd.length === 0) return prevData;
          return [...toAdd, ...prevData];
        });

        setDocNo((prevDoc) => {
          const assignedDoc = eventData.assignedDoc;
          const nextDoc = eventData.nextDocNumber || (assignedDoc ? assignedDoc + 1 : prevDoc);
          return Math.max(prevDoc, nextDoc);
        });
      }
    });

    socket.on("receiptUpdated", (updatedReceipt) => {
      if (updatedReceipt && updatedReceipt._id) {
        setData((prevData) =>
          prevData.map((item) =>
            item._id === updatedReceipt._id ? { ...item, ...updatedReceipt } : item
          )
        );
      }
    });

    socket.on("receiptDeleted", ({ id }) => {
      if (id) {
        setData((prevData) => prevData.filter((item) => item._id !== id));
      }
    });

    socket.on("receiptsDeleted", ({ ids }) => {
      if (ids && Array.isArray(ids)) {
        const idSet = new Set(ids);
        setData((prevData) => prevData.filter((item) => !idSet.has(item._id)));
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [url]);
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
    { field: "id", headerName: "ID", width: 50 },
    { field: "doc", headerName: "Doc", width: 80 },
    // { field: 'date', headerName: 'Date', width: 130 },
    {
      headerName: "Date",
      field: "date",
      width: 130,
      renderCell: (param) =>
        moment.parseZone(param.value).local().format("DD/MM/YYYY"),
    },
    { field: "name", headerName: "Name", width: 150 },
    { field: "membership", headerName: "Membership", width: 130 },
    { field: "telephone", headerName: "Tele Phone", width: 130 },
    { field: "amount", headerName: "Amount", width: 100 },
    { field: "cash", headerName: "Payment Method", width: 130 },
    { field: "being", headerName: "Being", width: 130 },
    { field: "category", headerName: "Category", width: 130 },
    {
      headerName: "Microchip ",
      field: "microchip",
      width: 150,
      valueGetter: (param) => param.row.microchip ? moment.parseZone(param.row.microchip).local().format("DD/MM/YYYY") : ""
    },
    {
      field: "userName",
      headerName: "Created By",
      width: 130,
      valueGetter: (param) => param.row.userName || param.row.createdBy || "-"
    },



    {
      title: "Action",
      field: "Action",
      width: 100,
      renderCell: () => (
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
      renderCell: () => (
        <Fragment>
          <Button color="error" onClick={() => setAlert(true)}>
            <DeleteIcon />
          </Button>
        </Fragment>
      ),
    },

  ];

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
                          value={update.doc}
                          onChange={updateData}
                          required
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
                    <div className="row my-3 ">
                      <div className="col ">
                        <TextField
                          id="outlined-basic"
                          sx={{ width: 500 }}
                          label="The Amount Piad"
                          variant="outlined"

                          required
                          name="amount"
                          value={update.amount}
                          onChange={updateData}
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
                    <div className="row my-3 ">
                      <div className="col ">
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                          <DatePicker
                            name="microchip"
                            sx={{ width: 500 }}
                            label="Date of Microchip implementation"
                            // value={updateMicrochip}
                            format="DD/MM/YYYY"
                            value={update.microchip ? dayjs(update.microchip) : ''}
                            onChange={(newValue) => {
                              setupdateMicrochip(newValue);
                            }}
                            // onChange={updateData}
                            renderInput={(params) => (
                              <TextField name="date" {...params} />
                            )}
                          />
                        </LocalizationProvider>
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
            <div className="row my-3 ">
              <h1 className="text-center attractive-header ">
                Qatar Genetic Lab
              </h1>
            </div>
            <div className="row my-3 ">
              <div className="col ">
                <TextField
                  id="outlined-basic"
                  sx={{ width: 230 }}
                  //  disabled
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
                  </Select>
                </FormControl>
              </div>
            </div>
            <div className="row my-3 ">
              <div className="col ">
                <TextField
                  id="outlined-basic"
                  sx={{ width: 500 }}
                  label="The Amount Paid"
                  variant="outlined"
                  required
                  inputProps={{ min: 1 }}
                  autoComplete="off"
                  {...register("amount", { required: true })}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, ''); // Remove any non-numeric characters
                    e.target.value = value;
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
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    sx={{ width: 500 }}
                    label="Date of Microchip implementation"
                    value={microchip}
                    format="DD/MM/YYYY"
                    onChange={(newValue) => {
                      setMicrochip(newValue);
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
                disabled={isSubmitting}
                onClick={handleSaveButtonClick}
              >
                {" "}
                <SaveIcon className="mr-1" /> {isSubmitting ? "Saving..." : "Save Form"}
              </Button>
            </Stack>
          </form>
          <div
            style={{ textAlign: "left", position: "relative", bottom: "35px" }}
          >

          </div>
        </div>
        <div className="my-3">
          {config.accessToken === "M.Radwan" ? <Button variant="contained" color="error" disabled={selectedRows.length === 0} onClick={() => setAlert(true)}> Delete Rows  <DeleteIcon /></Button> : ""}

          <Button variant="contained" color="success" disabled={selectedData.length === 0} className="mx-5" onClick={() => clickPrintIcon()}> select Pritn <LibraryAddCheckIcon className="mx-2" /></Button>
          <Button variant="contained" disabled={selectedData.length === 0} className="" onClick={handleBarcodeClick}> select Barcode <QrCode2Icon className="mx-2" /></Button>
        </div>

        <div style={{ height: 400, width: "100%" }}>
          <DataGrid
            rows={data}
            columns={columns}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 5 },
              },
            }}
            pageSizeOptions={[5, 10]}
            onRowClick={(item) => setUpdate(item.row)}
            checkboxSelection
            getRowId={(row) => row._id}
            onSelectionModelChange={handleSelectionModelChange}

          />
        </div>
      </div>
    </div>
  );
}

export default Home;
