import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  Res,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request, Response } from 'express';
import { createReadStream } from 'fs';
import { Roles } from '../../common/roles.decorator';
import { CertificatesService } from './certificates.service';
import { IssueCertificateDto } from './certificates.dto';

@Controller({ path: 'certificates', version: '1' })
export class CertificatesController {
  constructor(private readonly service: CertificatesService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'STUDENT')
  findAll(@Req() req: Request & { user: { sub: string; role: string } }) {
    return this.service.listForUser(req.user);
  }

  @Post('issue')
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  issue(
    @Body() dto: IssueCertificateDto,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request & { user: { sub: string } },
  ) {
    if (!file) throw new BadRequestException('PDF file upload (field: file) is required.');
    return this.service.issueCertificate(dto, file, req.user.sub);
  }

  @Get(':id/download')
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'STUDENT')
  async download(
    @Param('id') id: string,
    @Req() req: Request & { user: { sub: string; role: string } },
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const { cert, fullPath } = await this.service.getDownloadStreamInfo(id, req.user);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${cert.originalName}"`,
      'X-Content-Type-Options': 'nosniff',
    });
    return new StreamableFile(createReadStream(fullPath));
  }
}
