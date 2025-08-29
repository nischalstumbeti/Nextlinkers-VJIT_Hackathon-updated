
"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getAllFeedbackSubmissions, getFeedbackSurveys } from "@/lib/storage";
import type { FeedbackSubmission, FeedbackSurvey } from "@/lib/data";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Wand2, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { summarizeFeedback, type SummarizeFeedbackOutput } from "@/ai/flows/summarize-feedback-flow";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function FeedbackReportsPage() {
    const [submissions, setSubmissions] = useState<FeedbackSubmission[]>([]);
    const [surveys, setSurveys] = useState<FeedbackSurvey[]>([]);
    const [selectedSurveyId, setSelectedSurveyId] = useState<string>('');
    const [isSummarizing, setIsSummarizing] = useState(false);
    const [summary, setSummary] = useState<SummarizeFeedbackOutput | null>(null);
    const [summaryError, setSummaryError] = useState<string | null>(null);

    useEffect(() => {
        setSubmissions(getAllFeedbackSubmissions());
        const availableSurveys = getFeedbackSurveys();
        setSurveys(availableSurveys);
        if (availableSurveys.length > 0) {
            setSelectedSurveyId(availableSurveys[0].id);
        }
    }, []);

    const filteredSubmissions = useMemo(() => {
        if (!selectedSurveyId) return [];
        return submissions.filter(s => s.surveyId === selectedSurveyId);
    }, [selectedSurveyId, submissions]);
    
    const selectedSurvey = useMemo(() => {
        return surveys.find(s => s.id === selectedSurveyId);
    }, [selectedSurveyId, surveys]);

    const handleGenerateSummary = async () => {
        if (!selectedSurvey) return;

        const textQuestions = selectedSurvey.questions.filter(q => q.type === 'text');
        if (textQuestions.length === 0) {
            setSummaryError("This survey has no open-ended questions to summarize.");
            return;
        }

        setIsSummarizing(true);
        setSummary(null);
        setSummaryError(null);

        const feedbackData = textQuestions.map(question => {
            return {
                question: question.text,
                answers: filteredSubmissions
                    .map(s => s.answers.find(a => a.questionId === question.id)?.answer)
                    .filter((a): a is string => typeof a === 'string' && a.trim() !== '')
            };
        });

        try {
            const result = await summarizeFeedback({
                surveyTitle: selectedSurvey.title,
                feedback: feedbackData
            });
            setSummary(result);
        } catch (error) {
            console.error("AI summarization failed:", error);
            setSummaryError("An error occurred while generating the summary.");
        } finally {
            setIsSummarizing(false);
        }
    };


    const ratingCharts = useMemo(() => {
        if (!selectedSurvey) return [];
        return selectedSurvey.questions.filter(q => q.type === 'rating').map(question => {
            const data = [1, 2, 3, 4, 5].map(rating => ({
                name: `Rating ${rating}`,
                count: filteredSubmissions.filter(s => s.answers.find(a => a.questionId === question.id)?.answer == rating).length
            }));
            return { question, data };
        });
    }, [selectedSurvey, filteredSubmissions]);

    const selectCharts = useMemo(() => {
        if (!selectedSurvey) return [];
        return selectedSurvey.questions.filter(q => q.type === 'select').map(question => {
            const data = question.options?.map(option => ({
                name: option,
                value: filteredSubmissions.filter(s => s.answers.find(a => a.questionId === question.id)?.answer === option).length
            })) || [];
            return { question, data };
        });
    }, [selectedSurvey, filteredSubmissions]);


    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline">Feedback Reports</h1>
                <p className="text-muted-foreground">Analyze and review user feedback submissions.</p>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Filter by Survey</CardTitle>
                    <Select value={selectedSurveyId} onValueChange={setSelectedSurveyId}>
                        <SelectTrigger className="w-full md:w-1/3 mt-2">
                            <SelectValue placeholder="Select a survey to view its report" />
                        </SelectTrigger>
                        <SelectContent>
                            {surveys.map(survey => (
                                <SelectItem key={survey.id} value={survey.id}>{survey.title}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </CardHeader>
            </Card>

            {selectedSurvey && (
                <>
                 <Card>
                    <CardHeader>
                        <CardTitle>Summary for: {selectedSurvey.title}</CardTitle>
                        <CardDescription>
                            Total Submissions: <Badge>{filteredSubmissions.length}</Badge>
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                       {filteredSubmissions.length === 0 ? (
                            <p className="text-muted-foreground text-center py-8">No submissions for this survey yet.</p>
                       ) : (
                            <Button onClick={handleGenerateSummary} disabled={isSummarizing}>
                                {isSummarizing ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                    <Wand2 className="mr-2 h-4 w-4" />
                                )}
                                Generate AI Summary
                            </Button>
                       )}
                    </CardContent>
                </Card>

                 {isSummarizing && (
                    <Card>
                        <CardContent className="p-6 flex items-center justify-center text-muted-foreground">
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            <p>Analyzing feedback and generating summary...</p>
                        </CardContent>
                    </Card>
                )}

                 {summaryError && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>{summaryError}</AlertDescription>
                    </Alert>
                )}

                {summary && (
                    <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Sparkles className="text-blue-600" />
                                AI-Generated Summary
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <h3 className="font-semibold">Overall Sentiment</h3>
                                <Badge variant="outline" className="capitalize">{summary.sentiment}</Badge>
                            </div>
                            <div>
                                <h3 className="font-semibold">Overall Summary</h3>
                                <p className="text-sm text-muted-foreground">{summary.overallSummary}</p>
                            </div>
                             <div className="space-y-2">
                                <h3 className="font-semibold">Question Summaries</h3>
                                {summary.questionSummaries.map((qs, index) => (
                                    <div key={index} className="p-3 border-l-2 border-blue-300 bg-background rounded-r-md">
                                        <p className="font-medium text-sm">{qs.question}</p>
                                        <p className="text-sm text-muted-foreground">{qs.summary}</p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {ratingCharts && ratingCharts.map(({ question, data }) => (
                    <Card key={question.id}>
                        <CardHeader>
                            <CardTitle className="text-lg">{question.text}</CardTitle>
                        </CardHeader>
                        <CardContent className="h-64">
                             <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis allowDecimals={false}/>
                                    <Tooltip />
                                    <Bar dataKey="count" fill="#8884d8" />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                ))}

                 {selectCharts && selectCharts.map(({ question, data }) => (
                    <Card key={question.id}>
                        <CardHeader>
                            <CardTitle className="text-lg">{question.text}</CardTitle>
                        </CardHeader>
                        <CardContent className="h-80 flex items-center justify-center">
                             <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={data} cx="50%" cy="50%" labelLine={false} label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`} outerRadius={100} dataKey="value">
                                         {data.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                ))}


                <Card>
                    <CardHeader>
                        <CardTitle>Detailed Submissions</CardTitle>
                        <CardDescription>Individual responses for the selected survey.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>User</TableHead>
                                    <TableHead>Date</TableHead>
                                    {selectedSurvey.questions.map(q => <TableHead key={q.id}>{q.text}</TableHead>)}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredSubmissions.length > 0 ? filteredSubmissions.map(submission => (
                                    <TableRow key={submission.id}>
                                        <TableCell>{submission.userName}</TableCell>
                                        <TableCell>{new Date(submission.submittedAt).toLocaleDateString()}</TableCell>
                                        {selectedSurvey.questions.map(q => {
                                            const answer = submission.answers.find(a => a.questionId === q.id)?.answer || "N/A";
                                            return <TableCell key={q.id}>{answer}</TableCell>;
                                        })}
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={selectedSurvey.questions.length + 2} className="h-24 text-center">No submissions for this survey yet.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
                </>
            )}
        </div>
    );
}
