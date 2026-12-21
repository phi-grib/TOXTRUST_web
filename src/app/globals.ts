import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class Endpoint {
    name: string = "";
    id: string  = "";
    compound: string = ""
    confidentiality: string = "";
    description: string = "";
    framework: string = "";
    listEndpoints : string[] = []
    maxUncertainty: number = 0.3;
    minBelief: number = 0.5;
    combinationPath: any;
    options:any;
    probabilities: any;
    decisions: any;
    rule: any;
    autorule: any = true;
    woe: any;
    inagakiScale: any
    shouldCombine:any

    resetForNewProject(){
        this.compound = "";
        this.confidentiality = "";
        this.description = "";
        this.framework = "";
        this.maxUncertainty = 0.3;
        this.minBelief = 0.5;
        this.autorule = true;
        this.woe = undefined;
        this.rule = undefined;
        this.inagakiScale = undefined;
        this.shouldCombine = undefined;
        this.decisions = undefined;
        this.probabilities = undefined;
        this.options = undefined;
        this.name = "";
        
    }
}

export class ControlInterface {
    displayManageEndpoints = false;
    displayCode = false;
    displayReferences = false;
    displayDocumentation = false;
}