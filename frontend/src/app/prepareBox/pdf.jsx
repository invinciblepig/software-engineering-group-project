import jsPDF from "jspdf";
import "jspdf-autotable";

export const generatePDF = (data) => {
  let fileName = "JS-pdf"
  const doc = new jsPDF("p", "pt", "a4")

    doc.setFontSize(16)
    doc.text(data, 20, 20, { maxWidth: 550, align: "left" })

    doc.save(`${fileName}.pdf`)

}