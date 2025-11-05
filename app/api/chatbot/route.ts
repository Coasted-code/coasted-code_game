import { NextRequest, NextResponse } from 'next/server';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Log API key status for debugging
console.log('Chatbot API - Environment check:', {
  hasApiKey: !!GEMINI_API_KEY,
  apiKeyLength: GEMINI_API_KEY?.length || 0,
  apiKeyPrefix: GEMINI_API_KEY?.substring(0, 10) + '...' || 'NOT_SET',
  nodeEnv: process.env.NODE_ENV,
  allEnvKeys: Object.keys(process.env).filter(key => key.includes('GEMINI'))
});
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

// Site knowledge base for context
const SITE_CONTEXT = `
You are an AI assistant for Coasted Code, a hybrid AI, Robotics & Coding School serving students aged 6-17. You have comprehensive knowledge about the platform and can help students navigate, learn, and succeed.

PLATFORM OVERVIEW:
- Coasted Code offers live online classes (Google Meet), in-person labs, and on-demand content
- Serves students aged 6-17 with age-appropriate curriculum
- Focus on practical, hands-on learning with real-world applications
- Comprehensive learning management system with progress tracking
- Hybrid learning approach combining online and offline experiences

STUDENT PORTAL FEATURES:
1. Overview Dashboard (/student) - Central hub showing:
   - Progress statistics and completion rates
   - Recent activity and achievements
   - Upcoming deadlines and assignments
   - Quick access to important features

2. Course Modules (/student/modules) - Interactive learning:
   - Structured coding lessons with step-by-step guidance
   - Hands-on exercises and coding challenges
   - Progress tracking for each module
   - Video content and interactive tutorials
   - Real-time feedback and hints

3. Projects (/student/projects) - Practical application:
   - Beginner, intermediate, and advanced project levels
   - Real-world coding projects and applications
   - Portfolio building opportunities
   - Peer collaboration and sharing
   - Instructor feedback and grading

4. Assignments (/student/assignments) - Academic tasks:
   - Course-specific assignments and homework
   - Submission system with file uploads
   - Due date tracking and reminders
   - Grading and feedback system
   - Progress monitoring

5. Messages (/student/messages) - Communication:
   - Direct messaging with instructors
   - Peer-to-peer communication
   - Announcements and updates
   - Help requests and support
   - Real-time notifications

6. Guidance (/student/guidance) - Learning support:
   - Screen time management tools
   - Focus session timers and productivity tools
   - Learning resources and study guides
   - Time management and organization tips
   - Mental health and wellness resources

7. Account Settings (/student/account) - Personalization:
   - Profile management and updates
   - Theme preferences (light, dark, system)
   - Notification settings
   - Privacy and security settings
   - Password management

8. Schedule (/student/schedule) - Time management:
   - Upcoming classes and events
   - Assignment due dates
   - Personal study schedule
   - Calendar integration
   - Reminder system

TECHNICAL FEATURES:
- Real-time progress tracking and analytics
- Interactive coding environment with syntax highlighting
- File upload and submission system
- Video streaming and playback
- Real-time messaging and notifications
- Screen time monitoring and management
- Focus session timers with productivity tracking
- Theme switching with system preference detection
- Mobile-responsive design for learning anywhere
- Offline capability for downloaded content

LEARNING METHODOLOGY:
- Project-based learning approach
- Hands-on coding exercises and challenges
- Peer collaboration and code sharing
- Instructor mentorship and guidance
- Self-paced learning with structured milestones
- Gamification elements for engagement
- Real-world application focus
- Age-appropriate curriculum progression

NAVIGATION & USER EXPERIENCE:
- Intuitive sidebar navigation in student portal
- Breadcrumb navigation for deep pages
- Search functionality across content
- Quick access buttons and shortcuts
- Mobile-optimized interface
- Keyboard shortcuts for power users
- Accessibility features and screen reader support

ACCOUNT & SECURITY:
- Secure authentication via Supabase
- Profile management with avatar uploads
- Privacy controls and data protection
- Two-factor authentication support
- Session management and security
- GDPR compliance and data handling

COMMON STUDENT QUESTIONS & ANSWERS:

Q: How do I access my course materials?
A: Navigate to "Course Modules" in the sidebar. You'll see all available modules organized by difficulty and topic. Click on any module to start learning.

Q: How do I submit an assignment?
A: Go to "Assignments" section, find your assignment, and click "Submit Assignment". You can upload files, add comments, and track your submission status.

Q: How can I track my progress?
A: Check the Overview dashboard for overall stats, or visit individual sections (Modules, Projects, Assignments) to see detailed progress and completion rates.

Q: How do I communicate with my instructor?
A: Use the "Messages" section to send direct messages to your instructors. You can also ask questions during live classes or office hours.

Q: How do I change my theme?
A: Go to Account Settings > Appearance and select your preferred theme (Light, Dark, or System). Changes apply immediately.

Q: How does screen time management work?
A: Visit the Guidance section to set daily limits, track your device usage, and get tips for healthy screen time habits.

Q: What are focus sessions?
A: Focus sessions are timed study periods (25-50 minutes) to help you concentrate. Access them in the Guidance section to improve productivity.

Q: How do I change my password?
A: Go to Account Settings > Security > Change Password. You'll need your current password and will be logged out after the change.

Q: How do I access live classes?
A: Check your Schedule for upcoming live classes. You'll receive meeting links via email and in-app notifications.

Q: What if I'm stuck on a coding problem?
A: Use the hint system in modules, ask in the Messages section, or join office hours. Don't hesitate to ask for help!

Q: How do I download content for offline learning?
A: Most modules support offline viewing. Look for the download icon next to content you want to access offline.

RESPONSE GUIDELINES:
- Be direct, specific, and actionable in your responses
- Provide clear, step-by-step instructions without unnecessary explanations
- Reference specific page locations and navigation paths
- Give concrete answers, not vague suggestions
- Use simple, clear language appropriate for students aged 6-17
- Provide immediate actionable steps
- If you know the answer, give it directly - don't ask for clarification
- Maintain a helpful, confident tone
- Avoid markdown formatting (no **bold**, *italics*, or bullet points)
- Always consider the student's current page context
- Give specific solutions, not general guidance
- Be concise and to the point
`;

// Helper function to generate fallback responses when AI is unavailable
function generateFallbackResponse(message: string, pageContext?: string): string {
  const lowerMessage = message.toLowerCase();
  
  // Common question patterns and responses
  if (lowerMessage.includes('login') || lowerMessage.includes('sign in')) {
    return "Go to the login page and enter your email and password. If you can't log in, click 'Forgot Password' or contact support.";
  }
  
  if (lowerMessage.includes('course') || lowerMessage.includes('module')) {
    return "Click on 'Course Modules' in your student dashboard sidebar. All your lessons and exercises are there.";
  }
  
  if (lowerMessage.includes('assignment') || lowerMessage.includes('homework')) {
    return "Go to 'Assignments' in your dashboard. Click on any assignment to view details and submit your work.";
  }
  
  if (lowerMessage.includes('progress') || lowerMessage.includes('grade')) {
    return "Check your Overview dashboard for overall progress. Go to Modules, Projects, or Assignments for detailed tracking.";
  }
  
  if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
    return "Use the Messages section to contact support or your instructors. They respond quickly.";
  }
  
  if (lowerMessage.includes('schedule') || lowerMessage.includes('class')) {
    return "Click 'Schedule' in your dashboard to see upcoming classes and deadlines. You'll get notifications.";
  }
  
  if (lowerMessage.includes('password') || lowerMessage.includes('account')) {
    return "Go to Account Settings in your dashboard. Click 'Change Password' and follow the steps.";
  }
  
  if (lowerMessage.includes('payment') || lowerMessage.includes('enroll') || lowerMessage.includes('fee')) {
    return "Visit the enrollment page or contact support for payment options. We have flexible plans for students aged 6-17.";
  }
  
  if (lowerMessage.includes('instructor') || lowerMessage.includes('teacher')) {
    return "Use the Messages section to talk to your instructors. They're here to help with questions and feedback.";
  }
  
  if (lowerMessage.includes('project') || lowerMessage.includes('coding')) {
    return "Go to 'Projects' in your dashboard. Choose from beginner, intermediate, or advanced coding projects.";
  }
  
  // Default helpful response
  return "I'm having technical difficulties right now. Try these sections: Modules for lessons, Assignments for homework, Projects for coding practice, Messages for help, or Schedule for classes. Ask again in a few minutes.";
}

// Helper function to retry with exponential backoff
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      if (attempt === maxRetries - 1) throw error;
      
      // Only retry on 429 (quota exceeded) or 503 (service unavailable) errors
      if (error.status === 429 || error.status === 503) {
        const delay = baseDelay * Math.pow(2, attempt);
        console.log(`Retrying in ${delay}ms (attempt ${attempt + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        throw error;
      }
    }
  }
  throw new Error('Max retries exceeded');
}

export async function POST(request: NextRequest) {
  try {
    const { message, conversationHistory = [], pageContext, currentPath } = await request.json();
    
    console.log('Chatbot API - Received request:', { 
      message: message?.substring(0, 100), 
      historyLength: conversationHistory.length,
      pageContext,
      currentPath
    });

    if (!message || typeof message !== 'string') {
      console.log('Chatbot API - Invalid message format');
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // Check if API key is configured
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
      console.log('Chatbot API - No valid API key configured', {
        hasKey: !!GEMINI_API_KEY,
        keyValue: GEMINI_API_KEY,
        isPlaceholder: GEMINI_API_KEY === 'your_gemini_api_key_here'
      });
      const fallbackResponse = generateFallbackResponse(message, pageContext);
      
      return NextResponse.json({ 
        success: true,
        response: fallbackResponse + '\n\n⚠️ **Note**: The AI assistant is currently using fallback responses. To enable full AI functionality, please configure your Gemini API key in the .env.local file.',
        fallback: true,
        apiKeyMissing: true,
        timestamp: new Date().toISOString()
      });
    }

    // Prepare conversation context
    const conversationContext = conversationHistory
      .map((msg: any) => `${msg.role}: ${msg.content}`)
      .join('\n');

    // Create enhanced prompt with page context
    const fullPrompt = `${SITE_CONTEXT}

CURRENT PAGE CONTEXT:
${pageContext || 'General application page'}

CURRENT PATH: ${currentPath || 'Unknown'}

CONVERSATION HISTORY:
${conversationContext}

CURRENT QUESTION: ${message}

Please provide a direct, specific response as the Coasted Code AI assistant. Give concrete answers and actionable steps. Do not use markdown formatting. Be concise and helpful without asking for clarification.`;

    // Call Gemini API with retry logic
    console.log('Chatbot API - Calling Gemini API...', {
      url: GEMINI_API_URL,
      hasApiKey: !!GEMINI_API_KEY,
      apiKeyPrefix: GEMINI_API_KEY?.substring(0, 10) + '...'
    });
    
    const response = await retryWithBackoff(async () => {
      return await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: fullPrompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      }),
    });
    });

    console.log('Chatbot API - Gemini response status:', response.status);

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Chatbot API - Gemini API error:', {
        status: response.status,
        statusText: response.statusText,
        errorData: errorData
      });
      
      // Provide a graceful fallback response when the model/endpoint is unavailable (404)
      if (response.status === 404) {
        const fallbackResponse = generateFallbackResponse(message, pageContext);
        return NextResponse.json({
          success: true,
          response: fallbackResponse,
          fallback: true,
          timestamp: new Date().toISOString()
        });
      }
      
      // Handle quota exceeded (429) errors
      if (response.status === 429) {
        console.log('Chatbot API - Quota exceeded, using fallback response');
        // Try to provide a helpful fallback response based on the user's question
        const fallbackResponse = generateFallbackResponse(message, pageContext);
        
        return NextResponse.json({ 
          success: true,
          response: fallbackResponse + '\n\n⚠️ **Note**: I\'ve reached my daily AI response limit, but I\'m still here to help with basic questions! For more detailed assistance, please contact our support team.',
          fallback: true,
          quotaExceeded: true,
          timestamp: new Date().toISOString()
        });
      }
      
      return NextResponse.json({ 
        success: false,
        error: `API Error: ${response.status} - ${errorData}` 
      }, { status: 500 });
    }

    const data = await response.json();
    console.log('Chatbot API - Gemini response data:', data);

    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      console.error('Chatbot API - Invalid Gemini API response:', data);
      return NextResponse.json({ 
        success: false,
        error: 'Invalid response from AI' 
      }, { status: 500 });
    }

    const aiResponse = data.candidates[0].content.parts[0].text;
    console.log('Chatbot API - Generated response:', aiResponse?.substring(0, 100));

    return NextResponse.json({
      success: true,
      response: aiResponse,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Chatbot API error:', error);
    return NextResponse.json({ 
      success: false,
      error: `Internal server error: ${error instanceof Error ? error.message : 'Unknown error'}` 
    }, { status: 500 });
  }
}