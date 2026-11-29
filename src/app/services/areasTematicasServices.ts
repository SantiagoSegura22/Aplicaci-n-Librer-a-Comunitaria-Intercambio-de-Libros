import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs/internal/Observable";
import { AreasT } from "../models/AreasT";

@Injectable({
    providedIn:'root',
})

export class areasTematicasServices{
    private areasTematicaUrl = 'http://localhost:3000/areasTematicas'
    constructor(private http: HttpClient){}

    getAreas(): Observable<AreasT[]>{
        return this.http.get<AreasT[]>(this.areasTematicaUrl)
    }
   
}