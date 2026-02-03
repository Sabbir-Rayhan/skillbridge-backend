import { Request, Response } from "express";
import { TutorService } from "./tutor.service";
import { auth } from "../../lib/auth";
import { fromNodeHeaders } from "better-auth/node";
import { prisma } from "../../lib/prisma";

const createProfile = async (req: Request, res: Response) => {
    try {
        const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
        if (!session) return res.status(401).json({ message: "Unauthorized" });

        const result = await TutorService.createTutorProfile(session.user.id, req.body);
        res.status(200).json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error creating profile", error });
    }
};


const getTutors = async (req: Request, res: Response) => {
    try {
        const { searchTerm, category } = req.query;

        
        const query: any = {
           
        };

     
        if (searchTerm) {
            query.OR = [
                { bio: { contains: String(searchTerm), mode: 'insensitive' } },
                { user: { name: { contains: String(searchTerm), mode: 'insensitive' } } }
            ];
        }

        if (category && category !== "All") {
            query.categories = {
                some: {
                    name: { equals: String(category), mode: 'insensitive' }
                }
            };
        }

        const tutors = await prisma.tutorProfile.findMany({
            where: query,
            include: {
                user: { select: { name: true, image: true, email: true } },
                categories: true,
                reviews: true,
            }
        });

        res.status(200).json({ success: true, data: tutors });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error fetching tutors" });
    }
};

const getCategories = async (req: Request, res: Response) => {
    try {
        const categories = await prisma.category.findMany({
            select: { id: true, name: true } 
        });
        res.status(200).json({ success: true, data: categories });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching categories" });
    }
};


const getTutorById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

         if (typeof id !== 'string') {
            return res.status(400).json({ 
                success: false, 
                message: "Invalid Tutor ID" 
            });
        }
        
        const tutor = await prisma.tutorProfile.findUnique({
            where: { id },
            include: {
                user: { select: { id: true, name: true, image: true, email: true } },
                categories: true,
                reviews: {
                    include: {
                        student: { select: { name: true, image: true } }
                    },
                    orderBy: { createdAt: 'desc' }
                }
            }
        });

        if (!tutor) {
            return res.status(404).json({ success: false, message: "Tutor not found" });
        }

        res.status(200).json({ success: true, data: tutor });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching tutor details" });
    }
};




export const TutorController = {
    createProfile,
    getTutors,
    getCategories,
    getTutorById, 
};

