import React, { useMemo, useRef, useState } from "react";
import { IoMdCall } from "react-icons/io";
import { FaLocationDot } from "react-icons/fa6";
import { useGetInvoicebyIdQuery } from "../../redux/apis/invoiceApi";
import { useParams, useNavigate } from "react-router-dom";
import img from "../../../public/logo.jpg";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const Bill = ({ invoiceId: propInvoiceId, onClose }) => {
 const { id: routeId } = useParams();
  const navigate = useNavigate();
  const invoiceId = propInvoiceId || routeId;

  const printRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);

  /* ---------------- API ---------------- */
  const { data: result, isLoading } = useGetInvoicebyIdQuery(invoiceId, {
    skip: !invoiceId,
  });

  /* ---------------- SAFE DATA (NO CONDITIONAL) ---------------- */
  const invoice = result?.data || {};
  const products = invoice.product_details || [];

  /* ---------------- CALCULATIONS (HOOKS ALWAYS RUN) ---------------- */
  const subTotal = useMemo(
    () =>
      products.reduce(
        (acc, item) =>
          acc + item.unit_price * item.product_quantity,
        0
      ),
    [products]
  );

  const taxAmount = useMemo(
    () =>
      products.reduce(
        (acc, item) =>
          acc +
          (item.unit_price *
            item.product_quantity *
            item.tax) /
            100,
        0
      ),
    [products]
  );

  const grandTotal = invoice.total_amount || 0;

  /* ---------------- LOADING (AFTER HOOKS) ---------------- */
  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
        <div className="bg-white rounded-lg p-6 w-[700px] text-center">
          <p className="text-pink-600 font-semibold text-lg">
            Loading Invoice...
          </p>
        </div>
      </div>
    );
  }

  if (!result?.data) return null;

  /* ---------------- HANDLERS ---------------- */
  const handleClose = () => {
    if (onClose) onClose();
    else navigate(-1);
  };

const handleDownloadPDF = async () => {
  if (!printRef.current) return;

  setIsDownloading(true);
  await new Promise((r) => setTimeout(r, 200));

  const input = printRef.current;

  // 🔐 Save original styles
  const prevOverflow = input.style.overflow;
  const prevTransform = input.style.transform;

  input.style.overflow = "visible";
  input.style.transform = "scale(1)";

  const canvas = await html2canvas(input, {
    scale: 3,
    backgroundColor: "#ffffff",
    useCORS: true,
    scrollY: 0,
  });

  // 🔁 Restore
  input.style.overflow = prevOverflow;
  input.style.transform = prevTransform;

  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF("p", "mm", "a4");

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // ✅ REAL MARGINS
  const marginX = 12; // left & right margin (mm)
  const usableWidth = pageWidth - marginX * 2;

  // ✅ HEIGHT BASED ON USABLE WIDTH (NOT FULL PAGE)
  const imgHeight = (canvas.height * usableWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = 0;

  // ✅ FIRST PAGE (CENTERED)
  pdf.addImage(
    imgData,
    "PNG",
    marginX,
    position,
    usableWidth,
    imgHeight
  );

  heightLeft -= pageHeight;

  // ✅ MULTI PAGE
  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(
      imgData,
      "PNG",
      marginX,
      position,
      usableWidth,
      imgHeight
    );
    heightLeft -= pageHeight;
  }

  pdf.save(`Invoice-${invoice.bill_number}.pdf`);
  setIsDownloading(false);
};



  /* ---------------- UI ---------------- */
  return (
       <div
      className="fixed inset-0 bg-black/40 flex justify-center items-center z-50"
      onClick={handleClose}
    >
      <div
        className="bg-white w-[600px] rounded-lg shadow-xl flex flex-col max-h-[95vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* SCROLL CONTAINER */}
        <div className="overflow-y-auto max-h-[95vh]">
          {/* PRINTABLE AREA */}
          <div
            ref={printRef}
            className="flex flex-col  bg-white"
          >
            {/* HEADER */}
            <div
              className="h-28 flex items-center justify-between px-8 text-white"
              style={{
                backgroundImage: "url('/Group 4.png')",
                backgroundSize: "cover",
              }}
            >
              <div className="text-center">
                <img src={img} alt="logo" className="w-10 h-10 mx-auto" />
                <h1
                  className="text-xl"
                  style={{ fontFamily: '"Great Vibes", cursive' }}
                >
                  Sonal
                </h1>
                <p className="text-xs font-semibold">Cosmetics</p>
              </div>
              <p className="text-xl font-semibold tracking-widest">
                INVOICE
              </p>
            </div>

            {/* BODY */}
            <div className="px-8 py-6 flex-grow">
              {/* CUSTOMER */}
              <div className="grid grid-cols-2 gap-6 mb-6 text-sm">
                <div>
                  <p className="font-semibold">Customer</p>
                  <p className="text-[#FF007B] font-bold">
                    {invoice.customer_name}
                  </p>
                  <p className="flex items-center gap-2 mt-2">
                    <IoMdCall /> {invoice.phone}
                  </p>
                  <p className="flex items-start gap-2">
                    <FaLocationDot /> {invoice.address}
                  </p>
                </div>

                <div className="text-right">
                  {!isDownloading && (
                    <button
                      onClick={handleDownloadPDF}
                      className="bg-[#FF007B] text-white px-3 py-1 rounded-full mb-2"
                    >
                      Download PDF
                    </button>
                  )}
                  <p>
                    Invoice No: <b>{invoice.bill_number}</b>
                  </p>
                <p>
  {new Date(invoice.createdAt).toLocaleDateString("en-GB")}
</p>
                </div>
              </div>

              {/* PRODUCTS TABLE */}
            <table className="w-full text-xs text-center border border-black border-collapse">
  <thead className="bg-[#FF007B] text-white">
    <tr>
      <th className="border border-black px-2 py-2">#</th>
      <th className="border border-black px-2 py-2">Product</th>
      <th className="border border-black px-2 py-2">Qty</th>
      <th className="border border-black px-2 py-2">Price</th>
      <th className="border border-black px-2 py-2">Total</th>
    </tr>
  </thead>

  <tbody>
    {products.map((p, i) => (
      <tr
        key={i}
        className="break-inside-avoid-page h-10"
      >
        <td className="border border-black px-2 py-2 align-middle leading-tight">
          {i + 1}
        </td>

        <td className="border border-black px-2 py-2 align-middle leading-tight whitespace-normal break-words">
          {p.product_name}
        </td>

        <td className="border border-black px-2 py-2 align-middle leading-tight">
          {p.product_quantity}
        </td>

        <td className="border border-black px-2 py-2 align-middle leading-tight">
          ₹{p.unit_price}
        </td>

        <td className="border border-black px-2 py-2 align-middle leading-tight">
          ₹{p.total_price}
        </td>
      </tr>
    ))}
  </tbody>
</table>


              {/* TOTALS */}
              <div className="flex justify-end mt-6 text-sm">
                <div>
                  <p>Sub Total : ₹{subTotal}</p>
                  <p>Tax : ₹{taxAmount}</p>
                  <p className="font-bold text-[#FF007B]">
                    Grand Total : ₹{grandTotal}
                  </p>
                </div>
              </div>
            </div>

            {/* FOOTER */}
            <div className="bg-gradient-to-r from-[#FF007B] to-[#CC0063] text-white text-xs text-center py-2">
              Payment due within 7 days. Returns accepted if unopened.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Bill;