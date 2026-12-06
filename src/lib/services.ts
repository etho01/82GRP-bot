import { prisma } from './db';

export const userActionService = {
  /**
   * Enregistrer une action utilisateur
   */
  async logAction(action: string, userId: string, typeAction: string = 'unknown', quantité: number = 1) {
    return await prisma().userAction.create({
      data: {
        action,
        typeAction,
        userId,
        quantité,
        date: new Date()
      }
    });
  },

  /**
   * Obtenir toutes les actions d'un utilisateur
   */
  async getActionsByUser(userId: string) {
    return await prisma().userAction.findMany({
      where: { userId },
      orderBy: { date: 'desc' }
    });
  },

  /**
   * Obtenir toutes les actions
   */
  async getAllActions() {
    return await prisma().userAction.findMany({
      orderBy: { date: 'desc' }
    });
  },

  /**
   * Obtenir les actions d'une certaine date
   */
  async getActionsByDate(userId: string, startDate: Date, endDate: Date) {
    return await prisma().userAction.findMany({
      where: {
        userId,
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      orderBy: { date: 'desc' }
    });
  },

  /**
   * Obtenir le total de quantité d'actions pour un utilisateur
   */
  async getTotalQuantity(userId: string): Promise<number> {
    const result = await prisma().userAction.aggregate({
      where: { userId },
      _sum: { quantité: true }
    });
    return result._sum.quantité || 0;
  },

  /**
   * Supprimer une action
   */
  async deleteAction(id: number) {
    return await prisma().userAction.delete({
      where: { id }
    });
  },

  /**
   * Supprimer toutes les actions d'un utilisateur
   */
  async deleteAllUserActions(userId: string) {
    return await prisma().userAction.deleteMany({
      where: { userId }
    });
  },
};
