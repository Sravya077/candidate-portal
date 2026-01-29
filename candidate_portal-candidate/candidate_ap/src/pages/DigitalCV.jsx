import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ShieldCheck, Mail, Phone, MapPin, Copy, QrCode, Globe, Linkedin, Github, Download } from "lucide-react";
import { toast } from "sonner";

const DigitalCV = () => {
  const { username } = useParams();

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied!");
  };

  const skills = [
    "React", "TypeScript", "Node.js", "AWS", "PostgreSQL", 
    "Docker", "GraphQL", "REST APIs", "CI/CD", "Microservices"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/5 to-background py-12">
      <div className="w-full max-w-4xl mx-auto px-4">
        {/* Header Card */}
        <Card className="shadow-2xl border-2 overflow-hidden mb-6">
          <div className="h-32 bg-gradient-to-r from-primary to-primary/60" />
          <CardContent className="relative pt-0 pb-8">
            <div className="flex flex-col items-center -mt-16">
              <Avatar className="h-32 w-32 border-4 border-background shadow-xl mb-4">
                <AvatarFallback className="text-4xl bg-gradient-to-br from-primary to-primary/60 text-white">
                  JD
                </AvatarFallback>
              </Avatar>
              
              <div className="text-center space-y-3">
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  <h1 className="text-3xl font-bold">John Doe</h1>
                  <Badge className="bg-green-600 hover:bg-green-700 text-white shadow-md">
                    <ShieldCheck className="h-4 w-4 mr-1" />
                    Verified
                  </Badge>
                </div>
                
                <p className="text-xl text-muted-foreground font-medium">
                  Senior Full Stack Developer
                </p>
                
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>San Francisco, CA</span>
                </div>

                {/* Social Links */}
                <div className="flex items-center justify-center gap-3 pt-2">
                  <Button variant="outline" size="sm">
                    <Globe className="h-4 w-4 mr-2" />
                    Website
                  </Button>
                  <Button variant="outline" size="sm">
                    <Linkedin className="h-4 w-4 mr-2" />
                    LinkedIn
                  </Button>
                  <Button variant="outline" size="sm">
                    <Github className="h-4 w-4 mr-2" />
                    GitHub
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* About Section */}
        <Card className="shadow-lg border-2 mb-6">
          <CardHeader>
            <CardTitle className="text-2xl">About</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">
              Passionate full stack developer with 5+ years of experience building scalable web applications. 
              Specialized in React, Node.js, and cloud technologies. Proven track record of delivering 
              high-quality solutions that drive business value. Strong advocate for clean code, testing, 
              and continuous improvement.
            </p>
          </CardContent>
        </Card>

        {/* Skills Section */}
        <Card className="shadow-lg border-2 mb-6">
          <CardHeader>
            <CardTitle className="text-2xl">Skills & Technologies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <Badge 
                  key={skill} 
                  variant="secondary" 
                  className="text-sm px-4 py-2 hover:bg-primary hover:text-primary-foreground transition-colors cursor-default"
                >
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Experience Section */}
        <Card className="shadow-lg border-2 mb-6">
          <CardHeader>
            <CardTitle className="text-2xl">Experience</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="relative border-l-4 border-primary pl-6 pb-6">
              <div className="absolute -left-2.5 top-0 w-5 h-5 rounded-full bg-primary border-4 border-background" />
              <div className="space-y-2">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                  <h3 className="font-bold text-lg">Senior Full Stack Developer</h3>
                  <Badge variant="outline" className="w-fit">2021 - Present</Badge>
                </div>
                <p className="text-primary font-medium">Tech Corp • San Francisco, CA</p>
                <ul className="text-muted-foreground space-y-2 mt-3">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>Led development of microservices architecture serving 1M+ users</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>Improved application performance by 60% through optimization</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>Mentored team of 5 junior developers</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="relative border-l-4 border-muted pl-6">
              <div className="absolute -left-2.5 top-0 w-5 h-5 rounded-full bg-muted border-4 border-background" />
              <div className="space-y-2">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                  <h3 className="font-bold text-lg">Full Stack Developer</h3>
                  <Badge variant="outline" className="w-fit">2019 - 2021</Badge>
                </div>
                <p className="text-primary font-medium">StartupXYZ • Remote</p>
                <ul className="text-muted-foreground space-y-2 mt-3">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>Built RESTful APIs and React applications from scratch</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>Implemented CI/CD pipelines reducing deployment time by 40%</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Education Section */}
        <Card className="shadow-lg border-2 mb-6">
          <CardHeader>
            <CardTitle className="text-2xl">Education</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="border-l-4 border-primary pl-6">
                <div className="space-y-2">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                    <h3 className="font-bold text-lg">Bachelor of Computer Science</h3>
                    <Badge variant="outline" className="w-fit">2015 - 2019</Badge>
                  </div>
                  <p className="text-primary font-medium">University of Technology</p>
                  <p className="text-muted-foreground text-sm">
                    GPA: 3.8/4.0 • Dean's List • Computer Science Society President
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Section */}
        <Card className="shadow-lg border-2 mb-6">
          <CardHeader>
            <CardTitle className="text-2xl">Contact Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Mail className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="font-medium">john.doe@email.com</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Phone className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="font-medium">+1 (555) 123-4567</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button className="flex-1 shadow-md" size="lg" onClick={handleCopy}>
            <Copy className="h-5 w-5 mr-2" />
            Share Profile
          </Button>
          <Button variant="outline" className="flex-1 shadow-md" size="lg">
            <QrCode className="h-5 w-5 mr-2" />
            Show QR Code
          </Button>
          <Button variant="outline" className="flex-1 shadow-md" size="lg">
            <Download className="h-5 w-5 mr-2" />
            Download PDF
          </Button>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-muted-foreground mt-8">
          This profile is verified by TalentGrid Suite • Last updated: December 2024
        </p>
      </div>
    </div>
  );
};

export default DigitalCV;
