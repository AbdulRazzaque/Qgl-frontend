import React, { useEffect, useState } from 'react'
import './pdf.scss'
import axios from 'axios';
import moment from 'moment'
// import logo from '../../images/logo.png';
import logo from '../images/logo.png'
import FIRSTLAB from '../images/FIRST LAB.png'
import stamp from '../images/stamp.jpeg'

const Receiptpdf = (props) => {
  const [currentDateTime, setCurrentDateTime] = useState(moment())
  console.log('props:', props); // Add this line
  // const locationData = props?.location?.state?.data;
  const rawData = props?.location?.state?.data;
  const locationData = Array.isArray(rawData) ? rawData : [rawData];
  console.log(locationData, 'location Data')
  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      setCurrentDateTime(moment());
      window.print();
    }, 1000);
    //Cleare the timeout when the componet unouts to prevet memory
    return () => clearTimeout(timeoutId)
  }, [])
  return (

    locationData.map((locationData, i) => {

      return (
        <>

          <div className="">

            <div className='row text-center'>
              <div className='col-11'>
                <img src={FIRSTLAB} alt="Logo" className='mylogo' />

              </div>
              <div className="bottem_border mx-5"></div>
              {/* <div className='col-4'>
                <img src={GENETICCENTER} alt="Logo" className='mylogo' />

              </div> */}
              <div className='col-4'>
                {/* {

                  locationData.category === "Committee" && <img src={COMMITTEELOGO} alt="Logo" className='mylogo' />
                } */}
                {/* 
                {

                  locationData.category === "CBC+Biochemistry" && <img src={FIRSTLAB} alt="Logo" className='mylogo ' />
                } */}


              </div>
            </div>
            <div className='mx-5 my-2' style={{ position: 'relative' }}>
              <div style={{
                position: 'absolute', left: '10px', top: '12px', fontWeight: 'bold', fontSize: '15px', color: 'red'
              }}>
                Reference No: {locationData.referenceNo}
              </div>
              <div className='title'>
                <h1 className='text-center title1'>سند قبض</h1>
                <h1 className='text-center title2 '>RECEIPT VOUCHER</h1>
                <h4 className='text-center title3'>QR ريال قطري </h4>
              </div>
            </div>



            <div class="container center-print">
              <div class="row my-3 justify-content-center align-items-center headerLeft">

                <div class="col-auto">
                  <h3 className='key'> No : <span className='value'>{locationData.doc}</span> </h3>
                </div>
                <div class="col-auto">
                  <div class="row">
                    <div class="col-auto dark-border">
                      <h3 className='key'> Amount</h3>
                    </div>
                    <div class="col-auto  dark-border">
                      <h3 className='key'>{locationData.totalCost || locationData.amount}</h3>
                    </div>
                    <div class="col-auto dark-border">
                      <h3 className='key'> المبلغ</h3>
                    </div>
                  </div>
                </div>
                <div class="col-auto">
                  {/* <h3 className='key'>Date: <span className='value'>{new Date(locationData.date).toLocaleDateString('en-US')}</span> */}
                  <h3 className='key'>
                    Date: <span className='value'>{new Date(locationData.date).toLocaleDateString('en-GB')}</span>


                  </h3>



                </div>
                <div class="col-auto">
                  {/* <h3 className='key'>
                    Expiry Date: <span className='value'>  {new Date(new Date(locationData.date).setMonth(new Date(locationData.date).getMonth() + 1))
                      .toLocaleDateString('en-GB')}</span>


                  </h3> */}



                </div>
              </div>
            </div>
            <div class="container center-print">
              <div class="row my-3 justify-content-center align-items-center">
                {/* First Row Start Here  */}
                <div class="col-3 my-2">
                  <h3 className='key'>Received From Mr/ Mrs</h3>
                </div>
                <div class="col-4 my-2 dark-border border-top-0 border-left-0 border-right-0">
                  <span className='name'><b>{locationData.name}</b></span>
                </div>
                <div class="col-3 my-2">
                  <h3 className='key'>استلمنا من السيد</h3>
                </div>
                {/* Second Row start Here  */}
                <div class="col-3 my-2">
                  <h3 className='key'>The Amount Paid</h3>
                </div>
                <div class="col-4 my-2 dark-border border-top-0 border-left-0 border-right-0">
                  <span style={{ whiteSpace: "nowrap" }}>
                    {locationData.unitPrice && locationData.noOfSamples
                      ? `Unit Price:- ${locationData.unitPrice} QR × Sample No:- ${locationData.noOfSamples} = Total:- ${locationData.totalCost || locationData.amount} QR`
                      : `${locationData.totalCost || locationData.amount} QR`}
                  </span>
                </div>
                <div class="col-3 my-2">
                  <h3 className='key'>المبلغ المدفوع </h3>
                </div>
                {/* Third Row start Here  */}
                <div class="col-3 my-2">
                  <h3 className='key'>Membership No</h3>
                </div>
                <div class="col-4 my-2 dark-border border-top-0 border-left-0 border-right-0">
                  <span className='value'>{locationData?.membership}</span>
                </div>
                <div class="col-3 my-2">
                  <h3 className='key'>رقم المشارك</h3>
                </div>
                {/* forth Row start Here  */}
                <div class="col-3 my-2">
                  <h3 className='key'>Payment Method</h3>
                </div>
                <div class="col-4 my-2 dark-border border-top-0 border-left-0 border-right-0">
                  <span className='value'>{locationData.cash}</span>
                </div>
                <div class="col-3 my-2">
                  <h3 className='key'>طريقه الدفع</h3>
                </div>
                {/* Fifh Row start Here  */}
                <div class="col-3 my-2">
                  <h3 className='key'>Being for</h3>
                </div>
                <div class="col-4 my-2 dark-border border-top-0 border-left-0 border-right-0">
                  <span className='value'>{locationData.being}</span>
                </div>
                <div class="col-3 my-2">
                  <h3 className='key'>ذلك عن</h3>
                </div>
                {/* Fifh Row start Here  */}
                <div class="col-3 my-2">
                  <h3 className='key'>Telephone</h3>
                </div>
                <div class="col-4 my-2 dark-border border-top-0 border-left-0 border-right-0">
                  <span className='value'>{locationData.telephone}</span>
                </div>
                <div class="col-3 my-2">
                  <h3 className='key'>هاتف</h3>
                </div>

                {/* seven Row Start Here  */}


              </div>


            </div>
            <div className='container sign '>
              <div className='row'>
                <div className='col-6'>
                  <h3 className='key'>توقيع المستلم</h3>
                  <h3 className='key receiver'> Receiver Sign</h3>
                </div>
                <div className='col-6' style={{ position: 'relative' }}>

                  <h3 className='key '>توقيع المحاسب</h3>
                  <h3 className='key receiver '> Accountant Sign</h3>
                  <img src={stamp} alt="stamp" className='stamp' />

                </div>
              </div>
            </div>
            <div className=" mx-5">

              <p><strong>NOTE:THIS MONEY IS NOT REFUNDABLE AND CANNOT BE USED FOR ANOTHER SERVICE.   </strong></p>

              <p className="arabicNote"><strong>ملحوظة
                :عميلنا العزيز، يرجى العلم بأن هذا المبلغ غير قابل للاسترداد ولا يمكن استخدامه لخدمة أخرى</strong></p>
            </div>
            <div className="row mx-5">
              <div className="pdf-footer-section ">
                {/* <div className="footer-red-bar"></div>
              <div className="footer-brand-title">FIRST LAB W.L.L</div>
              <div className="footer-red-bar"></div> */}
                <div className="footer-details-wrapper">
                  <div className="footer-details-line">
                    <span className='text-capitalize'>Zone53,Racing & Equestrian Club Rayyan, Qatar</span>
                    <span className="footer-red-dot">•</span>
                    <span className='text-capitalize'>P.O.BOX: 31221</span>
                    <span className="footer-red-dot">•</span>
                    <span className='text-capitalize'>C.R NO.47252</span>
                    <span className="footer-red-dot">•</span>
                    <span className='text-capitalize'>EMAIL:  Info@firstlabqatar.net</span>
                  </div>
                  {/* <div className="footer-details-line"> */}
                  {/* <span className='text-capitalize'>TEL: +974 4480 9639</span> */}
                  {/* <span className="footer-red-dot">•</span> */}
                  {/* <span className='text-capitalize'>CAPITAL QR. 200,000</span> */}
                  {/* <span className="footer-red-dot">•</span> */}
                  {/* <span className='text-capitalize'>EMAIL:  Info@firstlabqatar.net</span> */}
                  {/* </div> */}
                </div>
              </div>
            </div>

            <span className='printDate '>User: {locationData.userName}</span>
            <span className='printDate'>Issue Date: {currentDateTime.format("DD/MM/YYYY h:mm A")}</span>


          </div >

        </>
      )
    })




  )
}

export default Receiptpdf