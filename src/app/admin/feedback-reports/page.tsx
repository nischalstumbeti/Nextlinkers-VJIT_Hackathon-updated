
"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getAllFeedbackSubmissions, getFeedbackSurveys } from "@/lib/storage";
import type { FeedbackSubmission, FeedbackSurvey } from "@/lib/data";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Badge } from "@/components/ui/badge";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function FeedbackReportsPage() {
    const [submissions, setSubmissions] = useState<FeedbackSubmission[]>([]);
    const [surveys, setSurveys] = useState<FeedbackSurvey[]>([]);
    const [selectedSurveyId, setSelectedSurveyId] = useState<string>('');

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
                       {filteredSubmissions.length === 0 && <p className="text-muted-foreground text-center py-8">No submissions for this survey yet.</p>}
                    </CardContent>
                </Card>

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
