import { Component, OnInit, inject } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { FlaskService } from '../flask.service';
import { Endpoint } from '../globals';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AddEvidenceComponent } from '../add-evidence/add-evidence.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog} from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { ResultevidenceComponent } from '../resultevidence/resultevidence.component';
import { ToastrService } from 'ngx-toastr';
import { CapitalizePipe } from '../capitalize.pipe';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-list-evidences',
  standalone: true,
  imports: [CapitalizePipe, MatTableModule, MatButtonModule, AddEvidenceComponent, MatIconModule, MatCheckboxModule, MatTooltipModule],
  templateUrl: './list-evidences.component.html',
  styleUrl: './list-evidences.component.scss'
})
export class ListEvidencesComponent implements OnInit {
  readonly dialog = inject(MatDialog);

  constructor(private toastr: ToastrService, private flaskService: FlaskService, public endpoint: Endpoint) {

  }
  displayedColumns: string[] = ['name', 'type', 'weight', 'relevance', 'negative', 'uncertain', 'positive', 'decision', 'combine', 'delete'];
  dataSource = new MatTableDataSource<string>();
  listEvidences: any[] = [];
  listCombineEvidences: any[] = [];
  private evidenceRequest?: Subscription;
  ngOnInit(): void {
    this.flaskService.evidences$.subscribe(result => {
      if (result.endpointName === this.endpoint.name) {

        this.evidenceRequest?.unsubscribe();

        this.listEvidences = Object.values(result.data);
        this.dataSource.data = this.listEvidences;

      }
    });

    this.getEvidences();

    this.flaskService.updateEvidenceList$.subscribe(result => {
      this.getEvidences();
    })
  }

  getEvidences() {
    this.evidenceRequest?.unsubscribe();

    this.evidenceRequest = this.flaskService.getEvidences(this.endpoint.name).subscribe((result: any) => {
      if (result['success']) {

        this.listEvidences = Object.values(result['data']);
        this.dataSource.data = this.listEvidences;

      } else {
        console.log("Failed");
      }
    });

    this.flaskService.refreshEndpointData();
  }

  selectEvidence(evidence: any) {
    this.dialog.open(ResultevidenceComponent, {
      height: '700px',
      width: '1000px',
      data: {
        name: evidence.name
      }
    })

  }
  deleteEvidence(evidence: any, event: MouseEvent) {
    console.log("endpoint name" + this.endpoint.name)
    console.log("evidence name" + evidence.name)
    event.stopPropagation();


    this.flaskService.deleteEvidence(this.endpoint.name, evidence.name).subscribe((result: any) => {
      console.log(result)
      if (result['success']) {
        this.getEvidences();
        this.listCombineEvidences = this.listCombineEvidences.filter(
          item => item !== evidence.name
        );
        this.toastr.success(result['data'], '');
      } else {
        this.toastr.error(result['data'], '');
      }
    })
  }
  openNewEvidence() {
    this.dialog.open(AddEvidenceComponent, {
      maxHeight: "80vh",
      width: '1000px',
    });
  }


  runCombine() {

    this.flaskService.shouldCombine(this.listCombineEvidences).subscribe((result: any) => {
      if (result['success']) {

        this.toastr.success(result['message'], '');
        this.flaskService.runCombine().subscribe((result: any) => {
          if (result['success']) {
            this.endpoint.shouldCombine = this.listCombineEvidences
            this.toastr.success(result['message'], '');
            this.flaskService.refreshEndpointData();
            this.flaskService.updateCombinationPlot();
            setTimeout(() => {
              const nextStep = document.getElementsByTagName("mat-step-header")[3] as HTMLElement | undefined;
              nextStep?.click();
            }, 0);
          } else {
            this.toastr.error(result['message'], '');
          }
        })

      } else {
        this.toastr.error(result['message'], '');
      }
    }, (error) => {
      console.log(error)
    })
  }

  includeEvidence(event: any, row: any) {
    console.log(event.checked)
    if (event.checked) {
      const name = this.listEvidences[row].name;
      if (!this.listCombineEvidences.includes(name)) {
        this.listCombineEvidences.push(name);
      }
    } else {
      this.listCombineEvidences = this.listCombineEvidences.filter(
        (evidence) => evidence !== this.listEvidences[row].name
      );
    }
  }

}
