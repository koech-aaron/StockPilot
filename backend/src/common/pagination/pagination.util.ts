import { BadRequestException } from "@nestjs/common";

export function getPagination(page='1', limit='10'){
    const currentPage= Number(page);
    const pageSize= Number(limit);

    if (
        !Number.isInteger(currentPage)||
        currentPage<1
    ){
        throw new BadRequestException('page must be a positive integer');
    }
    if (
        !Number.isInteger(pageSize)||pageSize<1 || pageSize>100
    ){
        throw new BadRequestException('Limit must be an integer between 1 and 100',);
    }

    return {
        page:currentPage,
        limit:pageSize,
        skip:(currentPage-1) * pageSize,
    };
}


export function createPaginatedResponse<T>(
    data:T[],
    total:number,
    page:number,
    limit:number,
){
    return {
        data,
        meta:{
            total,
            page,
            limit,
            totalPagess:Math.ceil(total/limit),
        },
    };
}