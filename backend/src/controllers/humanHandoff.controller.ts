import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createHandoffTicket = async (req: Request, res: Response) => {
  const { sessionId, reason, context, userId } = req.body;

  const ticket = await prisma.supportTicket.create({
    data: {
      userId: userId || req.user?.userId || '',
      subject: reason || 'Support Request',
      description: JSON.stringify({ sessionId, context }),
      status: 'OPEN',
      priority: 'MEDIUM',
    },
  });

  res.json({ ticketId: ticket.id, message: 'Support ticket created' });
};

export const getHandoffQueue = async (_req: Request, res: Response) => {
  const tickets = await prisma.supportTicket.findMany({
    where: { status: 'OPEN' },
    orderBy: { createdAt: 'desc' },
  });

  res.json(tickets);
};
