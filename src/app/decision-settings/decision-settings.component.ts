import { Component, Input } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { FlaskService } from '../flask.service';
import { ToastrService } from 'ngx-toastr';
import { Endpoint } from '../globals';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { concatMap, finalize } from 'rxjs/operators';
import { EMPTY, of } from 'rxjs';
import {ListEvidencesComponent} from '../list-evidences/list-evidences.component';

@Component({
  selector: 'app-decision-settings',
  standalone: true,
  imports: [MatInputModule,MatFormFieldModule,FormsModule,MatButtonModule,MatSelectModule,MatCheckboxModule],
  templateUrl: './decision-settings.component.html',
  styleUrl: './decision-settings.component.scss'
})

export class DecisionSettingsComponent {
  @Input() listEvidencesComponent!: ListEvidencesComponent;
  constructor(private flaskService:FlaskService,private toastr:ToastrService,public endpoint:Endpoint){

  }
  ruleDisabled: boolean = true;
  inagakiSelected: boolean = true;
  isSubmitting = false;

  onSubmit(form: any) {
    if (this.isSubmitting) return;
    this.isSubmitting = true;

    const hasEvidences = this.listEvidencesComponent.listEvidences.length > 0;
    let completedSuccessfully = false;

    const ruleForm = {
      ...form.value,
      factor: Number(form.value.factor)
    };

    if (ruleForm.auto) {
      ruleForm.rule = 'auto';
      ruleForm.factor = 0.5;
    }

    const decisionForm = {
      maxUncertainty: this.endpoint.maxUncertainty,
      minBelief: this.endpoint.minBelief
    };

    this.flaskService.selectRule(ruleForm).pipe(
      concatMap((result: any) => {
        if (!result.success) {
          this.toastr.error(result.message, '');
          return EMPTY;
        }

        this.toastr.success(result.message, '');
        return this.flaskService.callDecisionInput(decisionForm);
      }),

      concatMap((result: any) => {
        if (!result.success) {
          this.toastr.error(result.message, '');
          return EMPTY;
        }

        if (!hasEvidences) return of(result);

        return this.flaskService.deleteCombinationAndEvidence(
          this.endpoint.name
        );
      }),

      concatMap((result: any) => {
        if (!result.success) {
          this.toastr.error(result.message, '');
          return EMPTY;
        }

        if (!hasEvidences) return of(result);

        return this.flaskService.reloadEvidences(
          this.endpoint.name
        );
      }),

      concatMap((result: any) => {
        if (!result.success) {
          this.toastr.error(result.message, '');
          return EMPTY;
        }

        if (!hasEvidences) return of(result);

        return this.flaskService.reloadCombinationPlot(
          this.endpoint.name
        );
      }),

      finalize(() => {
        this.isSubmitting = false;
      })

    ).subscribe({
      next: (result: any) => {
        if (result.success) {
          completedSuccessfully = true;
        } else {
          this.toastr.error(result.message, '');
        }
      },
      error: (error) => {
        console.error(error);
        this.toastr.error('Error en la petición', '');
      },
      complete: () => {
        if (completedSuccessfully) {
          setTimeout(() => {
            const nextStep = document.getElementsByTagName('mat-step-header')[2] as HTMLElement | undefined;
            nextStep?.click();
          }, 0);
        }
      }
    });
  }
  
  setValueWoE(form:any){
    this.flaskService.shouldWoeInput(form.value.WoE).subscribe((result:any)=>{
      if(result['success']){
        this.toastr.success(result['message'],'');
      }else{
        this.toastr.error(result['message'],'');
      }
    })
  }

  AutoRuleSelection(form:any){
    this.ruleDisabled = form.value.auto;
  }
  selectRule(event:MatSelectChange){
    if(event.value == "Inagaki"){
      this.inagakiSelected = false;
    }else {
      this.inagakiSelected = true;
      this.endpoint.inagakiScale = undefined
    }
  }
}


