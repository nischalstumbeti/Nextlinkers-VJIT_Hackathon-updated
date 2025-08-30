
"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getAllFeedbackSubmissions, getFeedbackSurveys } from "@/lib/storage";
import type { FeedbackSubmission, FeedbackSurvey } from "@/lib/data";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Badge } from "@/components/ui/badge";
import { List, Star, MessageSquareText, Sparkles, Loader2, AlertCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { summarizeFeedback, SummarizeFeedbackInput, SummarizeFeedbackOutput } from "@/ai/flows/summarize-feedback-flow";


const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function FeedbackReportsPage() {
    const [submissions, setSubmissions] = useState<FeedbackSubmission[]>([]);
    const [surveys, setSurveys] = useState<FeedbackSurvey[]>([]);
    const [selectedSurveyId, setSelectedSurveyId] = useState<string>('');
    const [aiSummary, setAiSummary] = useState<SummarizeFeedbackOutput | null>(null);
    const [isSummarizing, setIsSummarizing] = useState(false);
    const [summaryError, setSummaryError] = useState<string | null>(null);

    useEffect(() => {
        setSubmissions(getAllFeedbackSubmissions());
        const availableSurveys = getFeedbackSurveys();
        setSurveys(availableSurveys);
        if (availableSurveys.length > 0) {
            setSelectedSurveyId(availableSurveys[0].id);
        }
    }, []);

     useEffect(() => {
        // Reset AI summary when survey selection changes
        setAiSummary(null);
        setSummaryError(null);
    }, [selectedSurveyId]);

    const filteredSubmissions = useMemo(() => {
        if (!selectedSurveyId) return [];
        return submissions.filter(s => s.surveyId === selectedSurveyId);
    }, [selectedSurveyId, submissions]);
    
    const selectedSurvey = useMemo(() => {
        return surveys.find(s => s.id === selectedSurveyId);
    }, [selectedSurveyId, surveys]);

    const automatedReport = useMemo(() => {
        if (!selectedSurvey || filteredSubmissions.length === 0) return null;

        const report = {
            ratingQuestions: [] as any[],
            selectQuestions: [] as any[],
            textQuestions: [] as any[],
        };

        selectedSurvey.questions.forEach(question => {
            const questionAnswers = filteredSubmissions
                .map(s => s.answers.find(a => a.questionId === question.id)?.answer)
                .filter(a => a !== undefined && a !== null && a !== '');

            if (question.type === 'rating') {
                const numericAnswers = questionAnswers.map(a => Number(a)).filter(n => !isNaN(n));
                const average = numericAnswers.reduce((acc, val) => acc + val, 0) / numericAnswers.length;
                report.ratingQuestions.push({
                    text: question.text,
                    average: isNaN(average) ? 'N/A' : average.toFixed(2),
                    count: numericAnswers.length
                });
            } else if (question.type === 'select' && question.options) {
                const answerCounts = question.options.reduce((acc, option) => ({ ...acc, [option]: 0 }), {} as Record<string, number>);
                questionAnswers.forEach(ans => {
                    if (typeof ans === 'string' && answerCounts.hasOwnProperty(ans)) {
                        answerCounts[ans]++;
                    }
                });
                const totalAnswers = questionAnswers.length;
                const optionsWithStats = question.options.map(option => ({
                    name: option,
                    count: answerCounts[option],
                    percentage: totalAnswers > 0 ? (answerCounts[option] / totalAnswers) * 100 : 0
                }));

                report.selectQuestions.push({
                    text: question.text,
                    options: optionsWithStats
                });
            } else if (question.type === 'text') {
                 report.textQuestions.push({
                    text: question.text,
                    count: questionAnswers.length
                });
            }
        });

        return report;
    }, [selectedSurvey, filteredSubmissions]);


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
    
    const handleGenerateSummary = async () => {
        if (!selectedSurvey || filteredSubmissions.length === 0) return;

        setIsSummarizing(true);
        setAiSummary(null);
        setSummaryError(null);

        try {
            const feedbackData: SummarizeFeedbackInput = {
                surveyTitle: selectedSurvey.title,
                feedback: selectedSurvey.questions.map(q => ({
                    question: q.text,
                    answers: filteredSubmissions
                        .map(s => s.answers.find(a => a.questionId === q.id)?.answer)
                        .filter((a): a is string => typeof a === 'string' && a.trim() !== '')
                }))
            };

            const result = await summarizeFeedback(feedbackData);
            setAiSummary(result);

        } catch (error) {
            console.error("AI summarization failed:", error);
            setSummaryError("Failed to generate AI summary. Please try again later.");
        } finally {
            setIsSummarizing(false);
        }
    };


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
                           <div className="space-y-4">
                                <p className="text-sm text-muted-foreground">Automated report and detailed visualizations are available below.</p>
                                <Button onClick={handleGenerateSummary} disabled={isSummarizing}>
                                    {isSummarizing ? (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                        <Sparkles className="mr-2 h-4 w-4" />
                                    )}
                                    Generate AI Summary
                                </Button>
                           </div>
                       )}
                    </CardContent>
                </Card>

                {isSummarizing && (
                    <Card>
                         <CardContent className="p-6 flex flex-col items-center justify-center text-muted-foreground">
                            <Loader2 className="h-8 w-8 animate-spin" />
                            <p className="mt-2">The AI is analyzing the feedback... this might take a moment.</p>
                        </CardContent>
                    </Card>
                )}

                {summaryError && (
                     <Card className="bg-destructive/10 border-destructive">
                         <CardContent className="p-6 flex items-center justify-center text-destructive">
                            <AlertCircle className="h-6 w-6 mr-3" />
                           <p>{summaryError}</p>
                        </CardContent>
                    </Card>
                )}

                {aiSummary && (
                    <Card className="border-primary/50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                               <Sparkles className="text-primary" />
                               AI-Generated Summary
                            </CardTitle>
                            <CardDescription>Overall Sentiment: <Badge variant="secondary">{aiSummary.sentiment}</Badge></CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <h3 className="font-semibold text-sm">Overall Summary</h3>
                                <p className="text-sm text-muted-foreground p-3 bg-background rounded-md mt-1">{aiSummary.overallSummary}</p>
                            </div>
                             <div>
                                <h3 className="font-semibold text-sm">Question-by-Question Analysis</h3>
                                <div className="space-y-3 mt-2">
                                {aiSummary.questionSummaries.map((qs, i) => (
                                    <div key={i} className="p-3 border-l-2 bg-background rounded-r-md">
                                        <p className="font-medium text-sm">{qs.question}</p>
                                        <p className="text-sm text-muted-foreground mt-1">{qs.summary}</p>
                                    </div>
                                ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}
                
                {automatedReport && filteredSubmissions.length > 0 && (
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <List className="text-primary" />
                                Automated Report
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {automatedReport.ratingQuestions.length > 0 && (
                                <div className="space-y-2">
                                    <h3 className="font-semibold flex items-center gap-2"><Star className="h-4 w-4"/> Rating Question Averages</h3>
                                    {automatedReport.ratingQuestions.map((q, i) => (
                                        <div key={i} className="p-3 border-l-2 bg-background rounded-r-md">
                                            <p className="font-medium text-sm">{q.text}</p>
                                            <p className="text-sm text-muted-foreground">Average Rating: <Badge variant="secondary">{q.average} / 5</Badge> ({q.count} responses)</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                             {automatedReport.selectQuestions.length > 0 && (
                                <div className="space-y-4">
                                    <h3 className="font-semibold flex items-center gap-2"><List className="h-4 w-4"/> Select Question Distribution</h3>
                                    {automatedReport.selectQuestions.map((q, i) => (
                                         <div key={i} className="p-3 border-l-2 bg-background rounded-r-md space-y-3">
                                            <p className="font-medium text-sm">{q.text}</p>
                                            <div className="space-y-2">
                                                {q.options.map((opt: any, j: number) => (
                                                    <div key={j}>
                                                        <div className="flex justify-between text-xs text-muted-foreground">
                                                            <span>{opt.name}</span>
                                                            <span>{opt.count} responses ({opt.percentage.toFixed(0)}%)</span>
                                                        </div>
                                                         <Progress value={opt.percentage} className="h-2" />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                             {automatedReport.textQuestions.length > 0 && (
                                <div className="space-y-2">
                                    <h3 className="font-semibold flex items-center gap-2"><MessageSquareText className="h-4 w-4"/> Text Question Responses</h3>
                                     {automatedReport.textQuestions.map((q, i) => (
                                        <div key={i} className="p-3 border-l-2 bg-background rounded-r-md">
                                            <p className="font-medium text-sm">{q.text}</p>
                                            <p className="text-sm text-muted-foreground">{q.count} responses received. View details below.</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}


                {ratingCharts && ratingCharts.length > 0 && filteredSubmissions.length > 0 && ratingCharts.map(({ question, data }) => (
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

                 {selectCharts && selectCharts.length > 0 && filteredSubmissions.length > 0 && selectCharts.map(({ question, data }) => (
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
