import React, { useEffect } from "react";
import { setPrintSize } from '../printUtils';
import { useLocation, useNavigate } from "react-router-dom";
import "./genetic-print.css";

import  firstLabLogo from '../../images/FIRST LAB.png'
import GENETICCENTER from '../../images/GENETIC CENTER.png'
import COMMITTEELOGO from '../../images/COMMITTEE LOGO.jpg'
import FOOTER from '../../images/FOOTER.png'
const GeneticPrint = () => {
  const { state } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!state) return;
    setTimeout(() => {
      setPrintSize('A4 portrait');
      window.print();
      setTimeout(() => setPrintSize('auto'), 1000); // Reset after print
    }, 1000);
  }, [state]);

  if (!state) {
    navigate("/Genetic");
    return null;
  }

  const { customer, animals, receipt } = state;

  return (
    <div className="container">
  <div className='row my-4 '>
       <div className='col-4 '>
     <img src={firstLabLogo} alt="Logo" className='mylogo' />
   
       </div>
       <div className='col-4'>
     <img src={GENETICCENTER} alt="Logo" className='mylogo' />
   
       </div>
       <div className='col-4'>
    
      <img src={COMMITTEELOGO} alt="Logo" className='mylogo' />
   
    
     
    
       </div>
     </div>
      {/* HEADER */}
      <div className="d-flex justify-content-between mb-3 border-bottom pb-2 my-5">
      
      </div>
      <div className="d-flex justify-content-between mb-3  pb-2">
        <div>
          <h4 className="mb-0">Genetic Sample Request</h4>
          <small className="">
            Fill sample details. Camel, Father & Mother
          </small>
        </div>
        <div className="text-end ">
          <div><strong>Member No:</strong> {receipt?.membership || "N/A"}</div>
          <div><strong>Receipt:</strong> {receipt?.doc || "N/A"}</div>
          <div><strong>Amount:</strong> {receipt?.amount || "N/A"} QAR</div>
        </div>
      </div>
    
      {/* CUSTOMER INFO */}
      <div className="row mb-3 border p-2 customer-text">
        <div className="col-6"><strong>Customer:</strong> {customer.name}</div>
        <div className="col-6"><strong>Telephone:</strong> {customer.tel}</div>
        <div className="col-6"><strong>Sample Type:</strong> {customer.sampleType}</div>
        <div className="col-6"><strong>Processing:</strong> {customer.processing}</div>
      </div>

      {/* ANIMALS */}
      {animals.map((rec, index) => (
        <div key={rec.uid} className=" mb-3 p-2">

          <div className="d-flex justify-content-between mb-2">
            <strong>Request #{index + 1}</strong>
            <span className="badge bg-secondary">
              {/* ID: {rec.uid.slice(-6)} */}
            </span>
          </div>

          <div className="row">
            {["camel", "father", "mother"].map((key) => (
              <div key={key} className="col-4">
                <div className="border p-2 mb-2">
                  <strong className="text-capitalize small  d-block mb-1">
                    {key} Information
                  </strong>
                  <div className="small">Name: {rec[key].name}</div>
                  <div className="small">Microchip: {rec[key].id}</div>
                  <div className="small">Age: {rec[key].age}</div>
                  <div className="small">Sex: {rec[key].sex || "-"}</div>
                  <div className="small">Breed: {rec[key].breed}</div>
                  <div className="small">Owner: {rec[key].owner}</div>
                  <div className="small">Lab No: {rec[key].labNo}</div>
                </div>
              </div>
            ))}
          </div>

        </div>
      ))}

       <div className='mt-0 position-fixed'>
     <img src={FOOTER} alt='footer'/>
   </div>
    </div>

  );
};

export default GeneticPrint;
