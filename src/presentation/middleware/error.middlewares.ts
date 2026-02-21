import type { Request, NextFunction, Response } from 'express'
import pkg from 'lodash'
import HTTP_STATUS from '~/common/constants/HTTP_STATUS.js'
import { ErrorWidthStatus } from '~/common/errors/ERROR.js'

const { omit } = pkg

export const defaultErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof ErrorWidthStatus) {
    return res.status(err.status).json(omit(err, 'status'))
  }

  res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
    message: err.message,
    errInfo: omit(err, ['stack'])
  })
}
