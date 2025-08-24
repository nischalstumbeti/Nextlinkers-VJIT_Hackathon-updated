
"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Printer, Check, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import jsbarcode from "jsbarcode";

export function DocumentViewer({ requestId }: { requestId: string }) {
  const [printedOnTimestamp, setPrintedOnTimestamp] = useState("");
  const [universityName, setUniversityName] = useState("NetLink University");

  useEffect(() => {
    const name = localStorage.getItem("universityName");
    if (name) {
      setUniversityName(name);
    }
  }, []);

  useEffect(() => {
    if (requestId) {
      jsbarcode("#barcode", requestId, {
        format: "CODE128",
        displayValue: true,
        fontSize: 14,
        height: 60,
        margin: 0,
      });
    }
  }, [requestId]);

  const handlePrint = () => {
    setPrintedOnTimestamp(new Date().toLocaleString());
    setTimeout(() => {
        window.print();
    }, 100);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center no-print">
        <div>
            <h1 className="text-3xl font-bold font-headline">Document Viewer</h1>
            <p className="text-muted-foreground">Official record for request: {requestId}</p>
        </div>
        <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print Document
        </Button>
      </div>

      <Card className="relative overflow-hidden print:shadow-none print:border-none">
         <style jsx global>{`
          @media print {
            body * {
              visibility: hidden;
            }
            .printable-area, .printable-area * {
              visibility: visible;
            }
            .printable-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              height: 100%;
            }
            .no-print {
              display: none;
            }
          }
        `}</style>
        <div className="printable-area p-4">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
            <p className="text-8xl font-black text-gray-200/50 dark:text-gray-700/50 rotate-[-30deg] select-none whitespace-nowrap opacity-50">
                {universityName}
            </p>
        </div>
        <div className="relative z-10">
        <CardHeader className="bg-muted/30 border-b">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="font-headline">{universityName}</CardTitle>
              <CardDescription>Service Request Form</CardDescription>
            </div>
            <div className="text-right">
                <svg id="barcode"></svg>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold text-sm text-muted-foreground">APPLICANT</h3>
              <p>Student Name</p>
            </div>
            <div>
              <h3 className="font-semibold text-sm text-muted-foreground">DEPARTMENT</h3>
              <p>Computer Science</p>
            </div>
            <div>
              <h3 className="font-semibold text-sm text-muted-foreground">REQUEST TYPE</h3>
              <p>Medical Leave</p>
            </div>
             <div>
              <h3 className="font-semibold text-sm text-muted-foreground">SUBMITTED ON</h3>
              <p>2024-07-23</p>
            </div>
          </div>
          <Separator />
          <div>
            <h3 className="font-semibold text-sm text-muted-foreground">REQUEST DETAILS</h3>
            <p>This is a sample request body text to demonstrate how the document will look. The user's full request would be displayed here.</p>
          </div>
          <Separator />
           <div>
            <h3 className="font-semibold text-sm text-muted-foreground">APPROVALS</h3>
            <div className="grid md:grid-cols-3 gap-4 mt-2">
                <div className="border rounded-lg p-4 text-center">
                    <h4 className="font-semibold">FA Approval</h4>
                    <div className="relative w-24 h-24 mx-auto my-2 rounded-full overflow-hidden border-2 border-green-500">
                        <Image src="https://placehold.co/100x100.png" alt="Approver Photo" layout="fill" objectFit="cover" data-ai-hint="person portrait" />
                    </div>
                    <p className="font-bold text-green-600 flex items-center justify-center gap-1"><Check className="h-4 w-4" /> Approved</p>
                    <p className="text-xs text-muted-foreground">Dr. Faculty Advisor</p>
                    <p className="text-xs text-muted-foreground">2024-07-24 10:30 AM</p>
                </div>
                <div className="border rounded-lg p-4 text-center border-dashed">
                    <h4 className="font-semibold">HOD Approval</h4>
                    <div className="w-24 h-24 mx-auto my-2 rounded-full bg-muted flex items-center justify-center">
                        <Clock className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="font-bold text-yellow-600">Pending</p>
                     <p className="text-xs text-muted-foreground">Dr. Head of Dept.</p>
                     <p className="text-xs text-muted-foreground">-</p>
                </div>
                <div className="border rounded-lg p-4 text-center border-dashed">
                    <h4 className="font-semibold">Admin Approval</h4>
                    <div className="w-24 h-24 mx-auto my-2 rounded-full bg-muted flex items-center justify-center">
                        <Clock className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="font-bold text-yellow-600">Pending</p>
                    <p className="text-xs text-muted-foreground">Admin Office</p>
                    <p className="text-xs text-muted-foreground">-</p>
                </div>
            </div>
          </div>
          <Separator />
          {printedOnTimestamp && (
            <div className="text-xs text-muted-foreground text-center print-only">
              <p>Document generated via secure workflow.</p>
              <p>Printed On: {printedOnTimestamp}</p>
            </div>
          )}
        </CardContent>
        </div>
        </div>
      </Card>
    </div>
  )
}

    