import { Component, OnInit, inject } from '@angular/core';
import * as PlotlyJS from 'plotly.js-dist-min';
import { PlotlyModule } from 'angular-plotly.js';
import { CommonModule } from '@angular/common';
import { FlaskService } from '../flask.service';
import { Endpoint } from '../globals';
import { MatIconModule } from '@angular/material/icon';
PlotlyModule.plotlyjs = PlotlyJS;
import { ToastrService } from 'ngx-toastr';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { ResultevidenceComponent } from '../resultevidence/resultevidence.component';
import { CapitalizePipe } from "../capitalize.pipe";
import { Subscription, forkJoin } from 'rxjs';

@Component({
  selector: 'app-plotly-graph',
  standalone: true,
  imports: [MatIconModule, CommonModule, PlotlyModule, MatButtonModule, CapitalizePipe],
  templateUrl: './plotly-graph.component.html',
  styleUrl: './plotly-graph.component.scss'
})

export class PlotlyGraphComponent implements OnInit {
  readonly dialog = inject(MatDialog);
  constructor(private flaskSerice: FlaskService, public endpoint: Endpoint, private toastr: ToastrService) {

  }
  resultData: any = undefined;
  graph: any = undefined;
  traces: any;
  private plotRequest?: Subscription;

  formatData() {
    console.log("formatData");
    let trace = [];
    for (let index = 0; index < this.resultData[0].length; index++) {
      console.log("index", index);
      for (let y = 0; y < this.resultData[0][index].length; y++) {
        console.log("y", y);
        console.log("value:", index);
      }
    }
  }

  deleteCombination() {
    this.flaskSerice.deleteCombination().subscribe((result: any) => {
      console.log("Delete combination");
      console.log(result);
      if (result['success']) {
        this.toastr.success(result['data'], '');
        this.resultData = undefined;
      } else {
        this.toastr.error(result['data'], '');
      }
    });
  }

  ngOnInit(): void {
    this.flaskSerice.plotData$.subscribe((result: any) => {
      if (result.endpointName === this.endpoint.name) {

        this.plotRequest?.unsubscribe();

        if (result.endpointResult.success) {
          this.endpoint.probabilities =
            result.endpointResult.data?.results?.[this.endpoint.name]?.probabilities;
        }

        this.updatePlot(result.graphResult);
      }
    });

    this.generatePlot();

    this.flaskSerice.generateCombinationPlot$.subscribe(() => {
      this.generatePlot();
    });
  }

  selectEvidence() {
    this.dialog.open(ResultevidenceComponent, {
      height: '700px',
      width: '1000px',
      data: {
        name: this.endpoint.name
      }
    });
  }

  generatePlot() {
    this.plotRequest?.unsubscribe();

    this.plotRequest = forkJoin({
      endpointResult: this.flaskSerice.getEndpoint(this.endpoint.name),
      graphResult: this.flaskSerice.getDataCombinationGraph()
    }).subscribe({
      next: (result: any) => {

        if (result.endpointResult.success) {
          this.endpoint.probabilities =
            result.endpointResult.data?.results?.[this.endpoint.name]?.probabilities;
        }

        this.updatePlot(result.graphResult);
      },
      error: (error) => {
        console.error(error);
      }
    });
  }

  updatePlot(result: any) {
    console.log("Fetching graph data...");
    console.log("BACKEND:", JSON.stringify(result.data));

    if (result['success'] && result['data']?.[0]?.length) {

      this.resultData = [
        [...result['data'][0]].reverse().map(
          (subarray: any[]) => [...subarray].reverse()
        ),
        [...result['data'][1]].reverse()
      ];

      console.log("Combination Data:");
      console.log(this.resultData);

    } else {
      this.resultData = undefined;
      this.graph = undefined;
      this.traces = [];
      return;
    }

    // Define colors and names for each trace
    const colors = ['rgb(202, 235, 238)', 'rgb(20, 161, 224)','rgb(25, 91, 160)' ];
    const names = ['Negative', 'Uncertain', 'Positive'];
    this.traces = [];
    
    // Create a bar trace for each category
    for (let i = 0; i < names.length; i++) {
      const trace = {
        x: this.resultData[0].map((dataPoint: any) => dataPoint[i]),
        y: this.resultData[1],
        text: this.resultData[0].map((dataPoint: any) => dataPoint[i]),
        textposition: 'middle center',
        textfont: {
          color: 'black',
          size: 14,
          family: 'Roboto, sans-serif'
        },
        insidetextanchor: 'middle',
        name: names[i],
        orientation: 'h',
        type: 'bar',
        marker: {
          color: colors[i],
          width: 1
        },
        hoverinfo: 'skip'
      };
      this.traces.push(trace);
    }

    console.log(this.traces);
    this.graph = {
      data: this.traces,
      layout: {
        width: 700,
        height: 400,
        title: {
          text: 'Combination of evidence',
          font: { size: 22, color: "black", family: "Roboto, sans-serif"},
          x: 0.45,
          y: 0.85
        },
        barmode: 'stack',
        legend: {
          traceorder: "normal",
          x: 0.96,
          xanchor: 'left',
          y: 1,
          yanchor: 'top'
        },
        xaxis: { visible: false },
        yaxis: {
          automargin: true,
          tickfont: { family: "Roboto, sans-serif", size: 14 }
        },
        bargap: 0.1,
        bargroupgap: 0,
        plot_bgcolor: "transparent",
        paper_bgcolor: "transparent",
        margin: { pad: 5 },
        hovermode: false
      }
    };
  }
}
