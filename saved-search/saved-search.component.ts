import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ServiceService } from '../../services/service.service';

@Component({
  selector: 'app-saved-search',
  templateUrl: './saved-search.component.html',
  styleUrl: './saved-search.component.css'
})
export class SavedSearchComponent 
{
  constructor(private service:ServiceService)
  {

  }

  ngOnInit()
  {
    this.getallsbcdata();
  }


  requestId:any;
  resultlist:any=[];

  searchReqId()
  {
     this.resultlist = [];   //clear old data first

     if(this.requestId)
     {
    const params={
      REQUEST_ID: this.requestId
    };
    this.service.ajax('GetChSbcTableObject',"http://schemas.cordys.com/sbc_data",params)
    .then((resp:any)=>
    {
      if(resp.tuple && resp)
      {
        const tuples=Array.isArray(resp.tuple)?resp.tuple : [resp.tuple];
        this.resultlist=tuples.map((t:any)=>t.old.CH_SBC_TABLE);
      }
      else{
        this.resultlist=[];
        alert('request ID not found');
      } 
    })
    .catch((err:any)=>
    {
      console.error( err +'error while searching');
    });
  }

  else{
    this.getallsbcdata();
  }

}
 getallsbcdata()
 {
    const params={};
    this.service.ajax('GetAllsbcdata ','http://schemas.cordys.com/sbc_data',params)
    .then((resp:any)=>
    {
      if(resp.tuple && resp)
      {
         const tuples=Array.isArray(resp.tuple)?resp.tuple : [resp.tuple];
         this.resultlist=tuples.map((t:any)=>t.old.CH_SBC_TABLE);
      }
      else{
        this.resultlist = [];

      }
    })
    .catch((err:any)=>
    {
      console.log(err +'error while getting details')
    })
  }
  clear()
  {
     this.requestId='';
     this.getallsbcdata();
  }
  delete()
  {
    this.resultlist=this.resultlist.filter((row:any)=>!row.selected);
  }


  selectAll(event:any)
  {
    const checked=event.target.checked;
    this.resultlist.forEach((row:any)=>row.selected=checked);
  }
}



