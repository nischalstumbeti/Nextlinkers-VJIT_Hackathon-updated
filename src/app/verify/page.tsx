
"use client";

import { useState, useRef, useEffect } from 'react';
import QrScanner from 'react-qr-scanner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldCheck, CameraOff, Upload, CheckCircle, XCircle, Clock, ScanLine } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import type { VerificationLog } from '@/lib/data';
import { getVerificationLogs, saveVerificationLog } from '@/lib/storage';
import { roleDetails } from '@/components/user-nav';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface SignatureData {
  requestId: string;
  approverName: string;
  approvalTimestamp: string;
  signatureId: string;
}

export default function VerifyPage() {
  const [scanResult, setScanResult] = useState<SignatureData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [verificationLogs, setVerificationLogs] = useState<VerificationLog[]>([]);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsClient(true);
    setVerificationLogs(getVerificationLogs());
  }, []);

  const processScanResult = (result: any) => {
      try {
        const data = JSON.parse(result.text);
        if (data.signatureId && data.approverName && data.approvalTimestamp && data.requestId) {
          setScanResult(data);
          setError(null);
          
          const currentUserRole = localStorage.getItem("userRole") as keyof typeof roleDetails;
          const currentUser = roleDetails[currentUserRole];

          const newLog: VerificationLog = {
            id: `VLOG-${Date.now()}`,
            documentId: data.requestId, // Use requestId from QR code
            scannerId: currentUser.email,
            scannerName: currentUser.name,
            scanTimestamp: new Date().toISOString(),
          };

          saveVerificationLog(newLog);
          setVerificationLogs(getVerificationLogs()); // Refresh logs

          toast({
            title: "Verification Successful",
            description: "Document signature is valid.",
          });

        } else {
          handleError("Invalid QR code format. Missing required data.");
        }
      } catch (e) {
        handleError("Not a valid signature QR code.");
      }
  }


  const handleScan = (result: any) => {
    if (result) {
      processScanResult(result);
    }
  };

  const handleError = (err: any) => {
    let message = "QR code scanning failed. Please try again.";
    if (typeof err === 'string') {
        message = err;
    } else if (err?.name === 'NotAllowedError') {
        message = "Camera access was denied. Please enable it in your browser settings.";
    }
    setError(message);
    setScanResult(null);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const qrCodeReader = (await import('qrcode-reader')).default;
          const qr = new qrCodeReader();
          qr.callback = (err, value) => {
            if (err) {
              handleError('Could not decode QR code from the uploaded image.');
              return;
            }
            if (value) {
                processScanResult({ text: value.result });
            }
          };
          qr.decode(e.target?.result as string);
        } catch (error) {
          handleError('Could not decode QR code from the uploaded image.');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isClient) return null;

  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold font-headline">Verify Document</h1>
        <p className="text-muted-foreground">Scan a document's QR code to verify its authenticity.</p>
      </div>

       <Tabs defaultValue="scanner">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="scanner">QR Scanner</TabsTrigger>
          <TabsTrigger value="history">Scan History</TabsTrigger>
        </TabsList>
        <TabsContent value="scanner">
           <Card>
            <CardHeader>
                <CardTitle>Scan Signature</CardTitle>
                <CardDescription>Point your camera at the QR code on the document or upload an image of it.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="border-2 border-dashed rounded-lg p-4 h-96 flex items-center justify-center bg-muted/50 overflow-hidden">
                    <QrScanner
                        onScan={handleScan}
                        onError={handleError}
                        constraints={{ video: { facingMode: 'environment' } }}
                        style={{ width: '100%', height: '100%' }}
                    />
                </div>
                <Button variant="outline" className="w-full" onClick={() => fileInputRef.current?.click()}>
                    <Upload className="mr-2 h-4 w-4" /> Upload Image
                </Button>
                <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />

                {error && (
                    <Alert variant="destructive">
                        <XCircle className="h-4 w-4" />
                        <AlertTitle>Verification Failed</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
                {scanResult && (
                    <Alert variant="default" className="border-green-500 bg-green-50 text-green-900">
                        <ShieldCheck className="h-4 w-4 text-green-600" />
                        <AlertTitle>Document Verified</AlertTitle>
                        <AlertDescription>
                            <p><strong>Request ID:</strong> {scanResult.requestId}</p>
                            <p><strong>Signature ID:</strong> <span className="font-mono text-xs">{scanResult.signatureId}</span></p>
                            <p><strong>Approved By:</strong> {scanResult.approverName}</p>
                            <p><strong>Approved On:</strong> {new Date(scanResult.approvalTimestamp).toLocaleString()}</p>
                        </AlertDescription>
                    </Alert>
                )}
            </CardContent>
        </Card>
        </TabsContent>
         <TabsContent value="history">
            <Card>
                <CardHeader>
                    <CardTitle>Recent Verifications</CardTitle>
                    <CardDescription>A log of all documents scanned by users in the organization.</CardDescription>
                </CardHeader>
                <CardContent>
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Document ID</TableHead>
                                <TableHead>Scanned By</TableHead>
                                <TableHead>Date & Time</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {verificationLogs.length > 0 ? verificationLogs.map(log => (
                                <TableRow key={log.id}>
                                    <TableCell className="font-mono text-xs">{log.documentId}</TableCell>
                                    <TableCell>{log.scannerName}</TableCell>
                                    <TableCell>{new Date(log.scanTimestamp).toLocaleString()}</TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={3} className="h-24 text-center">No verification scans recorded yet.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
