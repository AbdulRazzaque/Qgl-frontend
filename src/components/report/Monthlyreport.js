import React, { useState } from "react";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import Dashhead from "../Dashhead";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import {
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  TextField,
} from "@mui/material";
import {
  DatePicker,
  DesktopDatePicker,
  LocalizationProvider,
} from "@mui/x-date-pickers";
import PrintIcon from "@mui/icons-material/Print";
import { useForm } from "react-hook-form";
import axios from "axios";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import moment from "moment";
import dayjs from "dayjs";
import date from "date-and-time";
import MaterialTable from "material-table";
import { useHistory } from "react-router-dom/cjs/react-router-dom.min";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { saveAs } from "file-saver";
import * as XLSX from "xlsx";
function Monthlyreport() {
  const [display, setDisplay] = React.useState(false);
  const [data, setData] = React.useState([]);
  const [alert, setAlert] = useState(false);
  const [value, setValue] = React.useState("");
  const [value1, setValue1] = React.useState("");
  const [update, setUpdate] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [updatedate, setupdatedate] = React.useState(dayjs());
  const tableRef = React.useRef();
  const [filteredRows, setFilteredRows] = useState(null);

  const { handleSubmit } = useForm();
  const history = useHistory();

  const columns = [
    { field: "id", title: "ID", width: 50, render: (rowData) => rowData.isBatchSummary ? "" : rowData.id },
    {
      field: "doc",
      title: "Doc",
      width: 140,
      render: (rowData) => rowData.isBatchSummary ? (
        <span style={{ fontWeight: "bold", color: "#1e40af", backgroundColor: "#e0f2fe", padding: "4px 8px", borderRadius: "4px" }}>
          {rowData.doc}
        </span>
      ) : rowData.doc
    },
    {
      field: "referenceNo",
      title: "Ref No",
      width: 130,
      render: (rowData) => rowData.isBatchSummary ? "" : rowData.referenceNo
    },
    { field: "date", title: "Date", width: 130, type: "date", render: (rowData) => rowData.isBatchSummary ? "" : moment(rowData.date).format("DD/MM/YYYY") },
    {
      field: "name",
      title: "Name",
      width: 220,
      render: (rowData) => rowData.isBatchSummary ? (
        <strong style={{ color: "#334155" }}>{rowData.name}</strong>
      ) : rowData.name
    },
    {
      field: "unitPrice",
      title: "Unit Price",
      width: 130,
      render: (rowData) => {
        if (rowData.isBatchSummary) {
          return (
            <span style={{ fontWeight: "bold", color: "#15803d", backgroundColor: "#dcfce7", padding: "4px 10px", borderRadius: "4px", border: "1px solid #86efac", fontSize: "0.95rem" }}>
              {rowData.unitPrice !== undefined && rowData.unitPrice !== null && rowData.unitPrice !== "" ? `${Number(rowData.unitPrice).toLocaleString()} QR` : '-'}
            </span>
          );
        }
        return rowData.unitPrice !== undefined && rowData.unitPrice !== null && rowData.unitPrice !== "" ? `${rowData.unitPrice} QR` : '-';
      }
    },
    {
      field: "noOfSamples",
      title: "No. of Samples",
      width: 135,
      render: (rowData) => rowData.isBatchSummary ? (
        <strong style={{ color: "#0f172a" }}>{rowData.noOfSamples ? `${rowData.noOfSamples.toLocaleString()} Samples` : '-'}</strong>
      ) : (rowData.noOfSamples !== undefined && rowData.noOfSamples !== null && rowData.noOfSamples !== "" ? rowData.noOfSamples : '-')
    },
    { field: "membership", title: "Membership", width: 100, render: (rowData) => rowData.isBatchSummary ? "" : rowData.membership },
    { field: "telephone", title: "TelePhone", width: 100, render: (rowData) => rowData.isBatchSummary ? "" : rowData.telephone },
    { field: "cash", title: "Payment Method", width: 100, render: (rowData) => rowData.isBatchSummary ? "" : rowData.cash },
    { field: "being", title: "Being", width: 100, render: (rowData) => rowData.isBatchSummary ? "" : rowData.being },
    { field: "category", title: "category", width: 100, render: (rowData) => rowData.isBatchSummary ? "" : rowData.category },
    {
      title: "Actions",
      field: "actions",
      export: false,
      width: 90,
      render: () => (
        <IconButton
          onClick={() => setShowDialog(true)} // Add your click handler for the icon action
        >
          <EditIcon /> {/* Display the icon */}
        </IconButton>
      ),
    },
    {
      title: "Actions",
      field: "actions",
      export: false,
      width: 90,
      render: (rowData) => (
        <IconButton
          onClick={() => setAlert(true)} // Add your click handler for the icon action
        >
          <DeleteIcon /> {/* Display the icon */}
        </IconButton>
      ),
    },
    {
      title: "Actions",
      field: "actions",
      export: false,
      width: 90,
      render: (rowData) => (
        <IconButton
          onClick={() => clickPrintIcon(rowData)} // Add your click handler for the icon action
        >
          <PrintIcon /> {/* Display the icon */}
        </IconButton>
      ),
    },
  ];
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

  //--------------------------------------------------------- Get Data by date request ------------------------------------------------------------

  const onSubmit = async (formValues) => {
    try {
      const payload = {
        from: dayjs(value).format("YYYY/MM/DD"),
        to: dayjs(value1).format("YYYY/MM/DD"),
        ...formValues,
      };

      console.log("📤 Payload:", payload);

      const response = await axios.post(
        `${process.env.REACT_APP_DEVELOPMENT}/api/monthlyreportQGl`,
        payload
      );

      console.log("✅ Response:", response.data.data);
      setData(response.data.data); // note: renamed `pre` → `data`
    } catch (error) {
      console.error("❌ Error in onSubmit:", error);
    }
  };
  // ------------------------------------------Get api here -------------------------------------------------------------

  const alldata = async () => {
    try {
      await axios
        .get(`${process.env.REACT_APP_DEVELOPMENT}/api/getreceipt`)
        .then((response) => {
          // setData(response.data)
          let arr = response.data.map((item, index) => ({
            ...item,
            doc: `\u200B${item.doc}`,
            id: index + 1,
          }));
          setData(arr);
        });
    } catch (error) {
      console.log(error);
    }
  };

  const handleExportExcel = (evt, selectedRows) => {
    const handleMoment = (date) =>
      date
        ? moment.parseZone(date).local().format("DD/MM/YYYY hh:mm:ss A")
        : null;

    const filterData = (selectedRows?.length > 0 ? selectedRows : data).map(
      (item) => ({
        Doc: item.doc,
        "Ref No": item.referenceNo,
        Date: handleMoment(item.date),
        Name: item.name,
        "Unit Price": item.unitPrice,
        "No. of Samples": item.noOfSamples,
        "Total Cost": item.totalCost || item.amount,
        Membership: item.membership,
        Telephone: item.telephone,
        "Payment Method": item.cash,
        Being: item.being,
        Category: item.category,
      })
    );

    const worksheet = XLSX.utils.json_to_sheet(filterData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    saveAs(
      new Blob([excelBuffer], { type: "application/octet-stream" }),
      "Previous Details.xlsx"
    );
  };

  // useEffect(()=>{
  //   alldata()
  // },[])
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
          console.log(response);
          alldata();
        });
      setAlert(false);
    } catch (error) {
      console.log(error);
    }
  };

  // ------------------------------------------Print code here -------------------------------------------------------------

  const clickPrintIcon = (row) => {
    // setprintData(row)
    history.push("/Receiptpdf", { data: row });
    console.log(row, "After clicking clickpritn icon");
  };

  // ------------------------------------------Row Data get  code here -------------------------------------------------------------

  const handleRowClick = (event, rowData) => {
    setUpdate(rowData);
  };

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

  return (
    <div className="row">
      <div className="col-xs-12 col-sm-12 col-md-2 col-lg-2 col-xl-2">
        <Dashhead id={3} display={display} />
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

        <h1 className="title text-center my-5">Monthly Report Details</h1>
        <div style={{ height: 400, width: "100%" }}>
          <Container>
            {alert && (
              <div class="modal" style={{ display: alert ? "block" : "none" }}>
                <div class="modal-dialog" style={{ height: 600 }}>
                  <div class="modal-content">
                    <div class="modal-header">
                      <h5 class="modal-title">Delete Row</h5>
                    </div>
                    <div class="modal-body">
                      <p>Are you sure you want to delete this?</p>
                    </div>
                    <div class="modal-footer">
                      <button
                        type="button"
                        class="btn btn-primary"
                        onClick={() => deleteRow(update)}
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        class="btn btn-secondary"
                        data-dismiss="modal"
                        onClick={() => setAlert(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* This Dialog box is update  */}
            {update && (
              <Dialog open={showDialog} style={{ height: 600 }}>
                <DialogTitle>Update Data</DialogTitle>
                <DialogContent>
                  <form>
                    <div className="row">
                      <div className="col-6">
                        <div className="mb-3">
                          <label for="doc" class="form-label">
                            Doc No
                          </label>
                          <input
                            type="text"
                            class="form-control"
                            id="doc"
                            name="doc"
                            value={update.doc}
                            onChange={updateData}
                            required
                          />
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="mb-3">
                          <label for="referenceNo" class="form-label">
                            Ref No
                          </label>
                          <input
                            type="text"
                            class="form-control"
                            id="referenceNo"
                            name="referenceNo"
                            value={update.referenceNo || ""}
                            onChange={updateData}
                            readOnly
                          />
                        </div>
                      </div>
                      <div className="col-6 mt-4">
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                          <DatePicker
                            name="date"
                            // Adjust the padding value as needed
                            sx={{ width: 230 }}
                            label="Date"
                            value={dayjs(update.date)}
                            onChange={(newValue) => {
                              setupdatedate(newValue);
                            }}
                            format="DD/MM/YYYY"
                            renderInput={(params) => (
                              <TextField name="date" {...params} />
                            )}
                          />
                        </LocalizationProvider>
                      </div>

                      <div class="col-12">
                        <div class="mb-3">
                          <label for="name" class="form-label">
                            Received From Mr/Mrs
                          </label>
                          <input
                            type="text"
                            class="form-control"
                            id="name"
                            name="name"
                            value={update.name}
                            onChange={updateData}
                            required
                          />
                        </div>
                      </div>
                      <div class="col-12">
                        <div class="mb-3">
                          <label for="name" class="form-label">
                            Tele Phone
                          </label>
                          <input
                            type="text"
                            class="form-control"
                            id="name"
                            name="name"
                            value={update.telephone}
                            onChange={updateData}
                            required
                          />
                        </div>
                      </div>

                      <div class="col-12 my-2">
                        <div class="row align-items-center">
                          <div class="col-4 pe-1">
                            <label for="unitPrice" class="form-label fw-semibold text-secondary">
                              Unit Price
                            </label>
                            <div class="input-group">
                              <input
                                type="number"
                                class="form-control"
                                id="unitPrice"
                                name="unitPrice"
                                value={update.unitPrice !== undefined ? update.unitPrice : ""}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  const newTotal = (parseFloat(val) || 0) * (parseFloat(update.noOfSamples) || 0);
                                  setUpdate({ ...update, unitPrice: val, totalCost: newTotal, amount: newTotal });
                                }}
                                required
                              />
                              <span class="input-group-text">QR</span>
                            </div>
                          </div>
                          <div class="col-4 px-1">
                            <label for="noOfSamples" class="form-label fw-semibold text-secondary">
                              No. of Samples
                            </label>
                            <input
                              type="number"
                              class="form-control"
                              id="noOfSamples"
                              name="noOfSamples"
                              value={update.noOfSamples !== undefined ? update.noOfSamples : ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                const newTotal = (parseFloat(update.unitPrice) || 0) * (parseInt(val, 10) || 0);
                                setUpdate({ ...update, noOfSamples: val, totalCost: newTotal, amount: newTotal });
                              }}
                              required
                            />
                          </div>
                          <div class="col-4 ps-1">
                            <label for="totalCost" class="form-label fw-bold text-success">
                              Total Cost
                            </label>
                            <input
                              type="text"
                              class="form-control fw-bold border-success text-success"
                              style={{ backgroundColor: "#f0fdf4" }}
                              id="totalCost"
                              name="totalCost"
                              readOnly
                              value={`${(parseFloat(update.unitPrice) || 0) * (parseFloat(update.noOfSamples) || 0)} QR`}
                            />
                          </div>
                        </div>
                      </div>

                      <div class="col-12">
                        <div class="mb-3">
                          <label for="membership" class="form-label">
                            Membership No
                          </label>
                          <input
                            type="text"
                            class="form-control"
                            id="membership"
                            name="membership"
                            value={update.membership}
                            onChange={updateData}
                            required
                          />
                        </div>
                      </div>
                      <div class="col-12">
                        <div class="mb-3">
                          <label for="membership" class="form-label">
                            category
                          </label>
                          <input
                            type="text"
                            class="form-control"
                            id="membership"
                            name="category"
                            value={update.category}
                            onChange={updateData}
                            required
                          />
                        </div>
                      </div>

                      <div class="col-12">
                        <div class="mb-3">
                          <label for="cash" class="form-label">
                            Cash
                          </label>
                          <input
                            type="text"
                            class="form-control"
                            id="cash"
                            name="cash"
                            value={update.cash}
                            onChange={updateData}
                            required
                          />
                        </div>
                      </div>

                      <div class="col-12">
                        <div class="mb-3">
                          <label for="being" class="form-label">
                            Being for
                          </label>
                          <input
                            type="text"
                            class="form-control"
                            id="being"
                            name="being"
                            value={update.being}
                            onChange={updateData}
                          />
                        </div>
                      </div>
                    </div>
                  </form>
                </DialogContent>
                <DialogActions>
                  <button
                    type="button"
                    class="btn btn-primary"
                    onClick={updateRow}
                  >
                    Update
                  </button>
                  <button
                    type="button"
                    class="btn btn-danger"
                    onClick={() => setShowDialog(false)}
                  >
                    Cancel
                  </button>
                </DialogActions>
              </Dialog>
            )}
          </Container>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack
              direction="row"
              spacing={2}
              margin="23px"
              justifyContent="center"
            >
              {/* <TextField type="Date" sx={{width:200}} id="outlined-basic" label="" variant="outlined"  /> */}
              {/* <TextField type="Date"  format="yyyy-MM-dd HH:mm:ss" sx={{width:200}} id="outlined-basic" label="" variant="outlined"  /> */}

              <section>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    sx={{ width: 300 }}
                    label="From"
                    format="DD/MM/YYYY"
                    views={["year", "month", "day"]}
                    value={value}
                    onChange={(newValue) => setValue(newValue)}
                    renderInput={(params) => (
                      <TextField name="date" {...params} />
                    )}
                  />
                </LocalizationProvider>
              </section>
              <section>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    sx={{ width: 300 }}
                    label="To"
                    format="DD/MM/YYYY"
                    views={["year", "month", "day"]}
                    value={value1}
                    onChange={(newValue) => setValue1(newValue)}
                    renderInput={(params) => (
                      <TextField name="date" {...params} />
                    )}
                  />
                </LocalizationProvider>
              </section>
              <button type="submit" class="btn btn-primary">
                submit
              </button>
            </Stack>
          </form>
          <div>
            <Paper>
              <MaterialTable
                tableRef={tableRef}
                title="Previous Details"
                columns={columns}
                data={processDataWithBatchTotals(data)}
                onRowClick={(event, rowData) => !rowData.isBatchSummary && handleRowClick(event, rowData)}
                onSearchChange={() => setFilteredRows(tableRef.current?.state?.data || null)}
                onFilterChange={() => setFilteredRows(tableRef.current?.state?.data || null)}
                options={{
                  maxBodyHeight: "600px", // Adjust height as needed
                  maxBodyWidth: "600px", // Adjust width as needed
                  headerStyle: {
                    fontWeight: "bold",
                  },
                  // exportButton: true,
                  // pageSize: 50, // Set the initial page size to 100
                  // pageSizeOptions: [100,300,400], // Provide an array of possible page sizes
                  paging: false, // Disable pagination
                  search: true,
                  filtering: true,
                }}
                actions={[
                  {
                    icon: "save_alt",
                    tooltip: "Export to Excel",
                    isFreeAction: true,
                    onClick: (event) => handleExportExcel(event, data),
                  },
                ]}
              />

              {/* Grand Total Summary Bar */}
              {(() => {
                const rawActive = filteredRows || data || [];
                const seenDocs = new Set();
                const activeRows = rawActive.filter(r => {
                  if (r.isBatchSummary) return false;
                  const baseDoc = r.doc ? String(r.doc).replace(/\u200B/g, '').split('/')[0] : r._id;
                  if (seenDocs.has(baseDoc)) return false;
                  seenDocs.add(baseDoc);
                  return true;
                });
                const totalSamplesSum = activeRows.reduce((acc, row) => acc + (Number(row.noOfSamples) || 0), 0);
                const totalCostSum = activeRows.reduce(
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
                  <div
                    className="p-3 d-flex flex-wrap justify-content-between align-items-center"
                    style={{
                      backgroundColor: "#f8fafc",
                      borderTop: "2px solid #e2e8f0",
                      borderBottomLeftRadius: "4px",
                      borderBottomRightRadius: "4px",
                    }}
                  >
                    <div className="d-flex align-items-center gap-2 mb-2 mb-md-0">
                      <span className="badge bg-dark fs-6" style={{ padding: "6px 12px" }}>Grand Total</span>
                      <span className="text-muted fw-semibold">
                        ({activeRows.length} {activeRows.length === 1 ? "record" : "records"})
                      </span>
                    </div>
                    <div className="d-flex align-items-center gap-3 flex-wrap">
                      <div>
                        <span className="text-secondary fw-semibold me-1">No. of Samples:</span>
                        <span className="fw-bold text-dark fs-6" style={{ backgroundColor: "#e2e8f0", padding: "5px 12px", borderRadius: "6px" }}>
                          {totalSamplesSum.toLocaleString()} Samples
                        </span>
                      </div>
                      <div>
                        <span className="text-secondary fw-semibold me-1">Total Cost:</span>
                        <span className="fw-bold fs-6" style={{ backgroundColor: "#dcfce7", color: "#15803d", padding: "5px 14px", borderRadius: "6px", border: "1px solid #bbf7d0" }}>
                          {totalCostSum.toLocaleString()} QR
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </Paper>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Monthlyreport;
