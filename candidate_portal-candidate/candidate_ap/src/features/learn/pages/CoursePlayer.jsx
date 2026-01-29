import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CheckCircle, PlayCircle, Lock, Trophy } from "lucide-react";
import { toast } from "sonner";
import { learnAPI } from "../store/api/learnAPI";

const CoursePlayer = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [course, setCourse] = useState(null);

    // Mock data for different courses
    const courseContent = {
        1: [ // Advanced React & Next.js Masterclass
            { id: 1, title: "Introduction to React & Next.js", duration: "02:05", videoId: "Ke90Tje7VS0", completed: false },
            { id: 2, title: "Understanding Hooks & State", duration: "15:00", videoId: "hQAHSlTtcmY", completed: false },
            { id: 3, title: "Server Side Rendering (SSR)", duration: "09:30", videoId: "w7ejDZ8SWv8", completed: false },
            { id: 4, title: "Advanced Patterns & Performance", duration: "18:00", videoId: "dGcsHMXbSOA", completed: false },
            { id: 5, title: "Building the Final Project", duration: "45:00", videoId: "DLX62G4lc44", completed: false },
        ],
        2: [ // System Design for Tech Interviews
            { id: 1, title: "System Design Basics", duration: "11:00", videoId: "UzLMhqg3_Wc", completed: false },
            { id: 2, title: "Scaling Distributed Systems", duration: "20:00", videoId: "xpDnVSmNFX0", completed: false },
            { id: 3, title: "Load Balancing & Caching", duration: "12:45", videoId: "K0Ta65OqQkY", completed: false },
            { id: 4, title: "Database Sharding & Replication", duration: "06:00", videoId: "5m4YO7kUawA", completed: false },
            { id: 5, title: "Mock System Design Interview", duration: "44:30", videoId: "0163cssUxLA", completed: false },
        ],
        3: [ // Full Stack MERN Bootcamp
            { id: 1, title: "MongoDB Basics", duration: "02:00", videoId: "pWbMrx5rVBE", completed: false },
            { id: 2, title: "Express Server Setup", duration: "35:00", videoId: "L72fhGm1tfE", completed: false },
            { id: 3, title: "React Frontend", duration: "10:25", videoId: "Ke90Tje7VS0", completed: false },
            { id: 4, title: "Node.js Runtime", duration: "60:00", videoId: "TlB_eWDSMt4", completed: false },
            { id: 5, title: "Deployment Strategies", duration: "20:00", videoId: "I_rL_a1j1s", completed: false },
        ],
        4: [ // Data Structures & Algorithms
            { id: 1, title: "Big O Notation", duration: "10:00", videoId: "v4cd1O4zkGw", completed: false },
            { id: 2, title: "Arrays & Strings", duration: "15:00", videoId: "WpP4uDLDGvQ", completed: false },
            { id: 3, title: "Linked Lists", duration: "12:00", videoId: "njTh_OwMljA", completed: false },
            { id: 4, title: "Trees & Graphs", duration: "20:00", videoId: "oSWTXtMglKE", completed: false },
            { id: 5, title: "Dynamic Programming", duration: "30:00", videoId: "ABkG2q7nHh0", completed: false },
        ]
    };

    // Default mock lessons if course not found
    const defaultLessons = [
        { id: 1, title: "Introduction to the Course", duration: "5:20", videoId: "Ke90Tje7VS0", completed: false },
        { id: 2, title: "Setting Up the Environment", duration: "12:15", videoId: "hQAHSlTtcmY", completed: false },
        { id: 3, title: "Core Concepts Explained", duration: "18:40", videoId: "w7ejDZ8SWv8", completed: false },
        { id: 4, title: "Advanced Patterns", duration: "22:10", videoId: "dGcsHMXbSOA", completed: false },
        { id: 5, title: "Building the Final Project", duration: "45:00", videoId: "DLX62G4lc44", completed: false },
    ];

    const [lessons, setLessons] = useState([]);

    // Initialize activeLesson null initially, will set after lessons load
    const [activeLesson, setActiveLesson] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        const fetchCourse = async () => {
            try {
                const enrolledItems = await learnAPI.getEnrolledItems();
                // enrollment.id is always UUID now, but course content stores items by integer itemId
                const enrollment = enrolledItems.find(e => String(e.id) === id);

                if (enrollment) {
                    setCourse(enrollment);
                    const itemIdInt = parseInt(enrollment.itemId);

                    // Get lessons for this itemId or fallback
                    let currentLessons = courseContent[itemIdInt] ? [...courseContent[itemIdInt]] : [...defaultLessons];

                    // Calculate initial lessons completed based on progress
                    const completedCount = Math.floor((enrollment.progress || 0) / 20);

                    // Apply completion status
                    currentLessons = currentLessons.map((l, i) => ({
                        ...l,
                        completed: i < completedCount
                    }));

                    setLessons(currentLessons);
                    // Set first lesson as active or first uncompleted
                    const firstUncompleted = currentLessons.find(l => !l.completed) || currentLessons[0];
                    setActiveLesson(firstUncompleted);
                } else {
                    // Fallback for cases where direct course ID might be passed instead of enrollment ID
                    // This maintains compatibility with old links if any
                    const courseIdInt = parseInt(id);
                    if (!isNaN(courseIdInt)) {
                        setCourse({ id: id, title: "Demo Course", progress: 0 });
                        setLessons(courseContent[courseIdInt] ? [...courseContent[courseIdInt]] : [...defaultLessons]);
                        setActiveLesson(courseContent[courseIdInt] ? courseContent[courseIdInt][0] : defaultLessons[0]);
                    } else {
                        toast.error("Enrollment not found");
                        navigate("/learn");
                    }
                }

            } catch (err) {
                console.error("Failed to load course", err);
                toast.error("Failed to load enrollment data");
                setLessons(defaultLessons);
                setActiveLesson(defaultLessons[0]);
            } finally {
                setLoading(false);
            }
        };
        fetchCourse();
    }, [id, navigate]);

    const handleCompleteLesson = async (lessonId) => {
        const lessonIndex = lessons.findIndex(l => l.id === lessonId);
        if (lessonIndex === -1 || !course) return;

        // Mark as completed locally
        const updatedLessons = [...lessons];
        updatedLessons[lessonIndex].completed = true;
        setLessons(updatedLessons);

        // Calculate new progress (simple logic: 5 lessons, each 20%)
        const completedCount = updatedLessons.filter(l => l.completed).length;
        const newProgressValue = Math.min(100, Math.round((completedCount / lessons.length) * 100));

        try {
            // Use enrollment ID for progress update
            await learnAPI.updateProgress(course.id, newProgressValue);
            setCourse(prev => ({ ...prev, progress: newProgressValue }));
            toast.success("Lesson Completed! Progress Updated.");

            // Move to next lesson
            if (lessonIndex + 1 < lessons.length) {
                setActiveLesson(lessons[lessonIndex + 1]);
                setIsPlaying(false); // Reset player for new video
            }
        } catch (err) {
            console.error("Progress update failed", err);
            toast.error("Failed to update progress on server");
        }
    };

    if (loading || !activeLesson) return <div className="p-8 text-center">Loading course content...</div>;

    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Header */}
            <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10 px-4 h-14 flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate("/home")}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div className="flex-1">
                    <h1 className="text-sm font-semibold truncate">{course?.title || "Course Player"}</h1>
                </div>
                <div className="flex items-center gap-2">
                    <div className="text-xs font-medium text-muted-foreground">Progress:</div>
                    <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary transition-all duration-500" style={{ width: `${course?.progress || 0}%` }}></div>
                    </div>
                    <div className="text-xs font-bold w-8 text-right">{course?.progress || 0}%</div>
                </div>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3">
                {/* Main Content (Video Player) */}
                <div className="lg:col-span-2 bg-black/5 p-4 flex flex-col">
                    <div className="aspect-video bg-black rounded-lg flex items-center justify-center relative shadow-lg overflow-hidden group">
                        {!isPlaying ? (
                            <>
                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-50"></div>
                                <PlayCircle
                                    className="h-20 w-20 text-white opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all cursor-pointer relative z-10"
                                    onClick={() => setIsPlaying(true)}
                                />
                                <div className="absolute bottom-4 left-4 right-4 text-white z-10">
                                    <h2 className="text-xl font-bold">{activeLesson.title}</h2>
                                    <p className="text-sm opacity-80">Lesson {activeLesson.id}</p>
                                </div>
                            </>
                        ) : (
                            <iframe
                                width="100%"
                                height="100%"
                                src={`https://www.youtube.com/embed/${activeLesson.videoId}?autoplay=1&origin=http://localhost:5173`}
                                title="YouTube video player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                            ></iframe>
                        )}
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-bold">{activeLesson.title}</h2>
                            <p className="text-muted-foreground text-sm mt-1">Duration: {activeLesson.duration}</p>
                        </div>
                        {!activeLesson.completed ? (
                            <Button onClick={() => handleCompleteLesson(activeLesson.id)} className="gap-2">
                                <CheckCircle className="h-4 w-4" /> Mark Complete
                            </Button>
                        ) : (
                            <Button variant="outline" className="gap-2 text-green-600 border-green-200 bg-green-50" disabled>
                                <CheckCircle className="h-4 w-4" /> Completed
                            </Button>
                        )}
                    </div>

                    <div className="mt-6 prose prose-sm max-w-none text-muted-foreground">
                        <p>In this lesson, we will cover the fundamental aspects of the topic. Watch the video carefully and complete the exercises provided in the resources section.</p>
                    </div>
                </div>

                {/* Sidebar (Lesson List) */}
                <div className="border-l bg-muted/10 overflow-y-auto max-h-[calc(100vh-3.5rem)]">
                    <div className="p-4 border-b bg-background">
                        <h3 className="font-semibold text-sm">Course Content</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">{lessons.filter(l => l.completed).length} / {lessons.length} lessons completed</p>
                    </div>
                    <div className="divide-y">
                        {lessons.map((lesson, idx) => {
                            const isActive = activeLesson.id === lesson.id;
                            const isLocked = idx > 0 && !lessons[idx - 1].completed && !lesson.completed && !isActive;

                            return (
                                <div
                                    key={lesson.id}
                                    className={`p-4 flex items-start gap-3 hover:bg-muted/50 transition-colors cursor-pointer ${isActive ? 'bg-primary/5 border-l-2 border-primary' : ''}`}
                                    onClick={() => !isLocked && setActiveLesson(lesson)}
                                >
                                    <div className="mt-0.5">
                                        {lesson.completed ? (
                                            <CheckCircle className="h-4 w-4 text-green-600" />
                                        ) : isLocked ? (
                                            <Lock className="h-4 w-4 text-muted-foreground" />
                                        ) : (
                                            <PlayCircle className={`h-4 w-4 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-sm font-medium ${isActive ? 'text-foreground' : 'text-muted-foreground'} ${lesson.completed ? 'opacity-100 text-foreground' : ''}`}>
                                            {lesson.id}. {lesson.title}
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-0.5">{lesson.duration}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {course?.progress === 100 && (
                        <div className="p-6 text-center">
                            <div className="inline-flex p-3 rounded-full bg-yellow-100 mb-3">
                                <Trophy className="h-8 w-8 text-yellow-600" />
                            </div>
                            <h3 className="font-bold text-sm">Course Completed!</h3>
                            <p className="text-xs text-muted-foreground mt-1">You've mastered this course.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CoursePlayer;
