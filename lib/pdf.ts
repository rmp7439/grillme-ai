export async function extractPDF(file:File):Promise<string>{
  if(file.size>10*1024*1024)throw Error("Choose a PDF smaller than 10 MB.");
  const pdfjs=await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc="/pdf.worker.min.mjs";
  const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),useSystemFonts:true});
  try{
    const pdf=await task.promise;
    if(pdf.numPages>30)throw Error("Choose a PDF with at most 30 pages.");
    const pages:string[]=[];
    for(let i=1;i<=pdf.numPages;i++){
      const page=await pdf.getPage(i);
      const content=await page.getTextContent();
      pages.push(content.items.map(item=>"str" in item?item.str+(item.hasEOL?"\n":" "):"").join(""));
      page.cleanup();
    }
    const text=pages.join("\n\n").trim();
    if(text.length<30)throw Error("No readable résumé text found. Scanned PDFs need OCR; paste the text instead.");
    return text;
  }finally{await task.destroy();}
}
