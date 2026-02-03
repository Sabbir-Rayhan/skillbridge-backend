import {prisma} from '../../lib/prisma'

const createReview = async (studentId: string, data: { tutorProfileId: string; rating: number; comment: string }) => {
  
  const hasBooking = await prisma.booking.findFirst({
    where: {
        studentId: studentId,
        tutorId: data.tutorProfileId,
        status: "completed"
    }
  });

  if (!hasBooking) {
    throw new Error("You can only review tutors after a completed session.");
  }

  
  return await prisma.review.create({
    data: {
      studentId,
      tutorId: data.tutorProfileId,
      rating: data.rating,
      comment: data.comment
    }
  });
};

const getReviewsForTutor = async (tutorProfileId: string) => {
  return await prisma.review.findMany({
    where: { tutorId: tutorProfileId },
    include: {
        student: { select: { name: true, image: true } }
    },
    orderBy: { createdAt: 'desc' }
  });
};

export const ReviewService = {
  createReview,
  getReviewsForTutor
};


const createTutorProfile = async (userId: string, data: any) => {
  const categories = data.categories || []; // Fallback to empty array
  
  return await prisma.tutorProfile.create({
    data: {
      userId,
      bio: data.bio,
      hourlyRate: data.hourlyRate,
      experience: data.experience,
      categories: {
        connectOrCreate: categories.map((categoryName: string) => ({
          where: { name: categoryName },
          create: { name: categoryName },
        })),
      },
    }
  });
};

const getAllTutors = async (query: any) => {
 
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const skip = (page - 1) * limit;

  
  const { searchTerm, minPrice, maxPrice, category } = query;
  
  const andConditions: any[] = [];

  if (searchTerm) {
    andConditions.push({
      OR: [
        { bio: { contains: searchTerm, mode: 'insensitive' } },
        { user: { name: { contains: searchTerm, mode: 'insensitive' } } },
        { categories: { some: { name: { contains: searchTerm, mode: 'insensitive' } } } }
      ]
    });
  }

  
  if (category) {
    andConditions.push({ categories: { some: { name: { equals: category, mode: 'insensitive' } } } });
  }

 
  if (minPrice) {
    andConditions.push({ hourlyRate: { gte: Number(minPrice) } });
  }
  if (maxPrice) {
    andConditions.push({ hourlyRate: { lte: Number(maxPrice) } });
  }

  const whereCondition = andConditions.length > 0 ? { AND: andConditions } : {};

 
  const result = await prisma.tutorProfile.findMany({
    where: whereCondition,
    include: {
      user: { select: { id: true, name: true, image: true, email: true } },
      categories: true,
      reviews: { select: { rating: true } } 
    },
    skip,
    take: limit,
  });

  const total = await prisma.tutorProfile.count({ where: whereCondition });

  return {
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    data: result
  };
};

export const TutorService = {
  createTutorProfile,
  getAllTutors
};