import { Component } from '@angular/core';
import { ServiceService } from '../services/service.service';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormGroup,FormBuilder,Validators } from '@angular/forms';


@Component({
  selector: 'app-initiation',
  templateUrl: './initiation.component.html',
  styleUrl: './initiation.component.css'
})
export class InitiationComponent {

  // sector:any=['AD','FD','MTWD','MTBD','ME & POWEROL'];
  // approve:any=['Below 500','501 to 1500','Above 1500'];


initionForm !:FormGroup;
listdata:any=[];
initionlist:any=[];

// ,private dataPipe:DatePipe
constructor(private router:Router,private service:ServiceService,private route:ActivatedRoute,private fb:FormBuilder)
{

}

 ngOnInit()
 {
    // const datePipe = new DatePipe('en-IN');
    this.initionForm=this.fb.group(
        {
            REQUEST_ID:[''],
            INITIATION_DATE:[''],
            //INITIATION_DATE:[datePipe.transform(new Date(), 'yyyy-MM-dd')],
            SECTOR:['',Validators.required],
            APPROVING_AUTHORITY:['',Validators.required],
            PROJECT:['',Validators.required],
            PART_DESCRIPTION:['',Validators.required],
            PART_DESCRIPTION_OTHER:[''],
            REMARKS:['',Validators.required],

            
    })

  this.getlovdata();
  this.initionForm.get('APPROVING_AUTHORITY')?.valueChanges.subscribe(value=>
  {
    this.updatevisible(value);
  }
  )


  this.initionForm.get('PART_DESCRIPTION')?.valueChanges.subscribe(value => {
  const otherCtrl = this.initionForm.get('PART_DESCRIPTION_OTHER');

  if (value === 'Others') {
    otherCtrl?.setValidators(Validators.required);
  } else {
    otherCtrl?.clearValidators();
    otherCtrl?.setValue('');
  }

  otherCtrl?.updateValueAndValidity();
});

 }

 namespace="http://schemas.cordys.com/sbc_data";

getlovdata()
{
    const params={
        'fromID':"1",
        'toID':"5"
    };
    this.service.ajax("GetChSbcLovObjects",this.namespace,params)
    .then((resp:any)=>
    {
        console.log("cordys ",resp);
        if(resp && resp.tuple)
        {
            const tuples = Array.isArray(resp.tuple)? resp.tuple : [resp.tuple];

            this.listdata=tuples.map((det:any)=>det.old?.CH_SBC_LOV);
        }
        else{
            this.listdata=[];
        }

    })
    .catch((err:any)=>
    {
       // console.error("Error for fething details");
    });

 }

 // update visibility

 showModuleManager = false;
showCommodityHOD = false;
showPCMHead = false;


 updatevisible(value:string)
 {
    this.showModuleManager = false;
    this.showCommodityHOD =false;
    this.showPCMHead =false;

    if(!value)
        return;
    if(value=='Below 500')
    {
         this.showModuleManager = true;
    }
    else if(value=='501 to 1500')
    {
        this.showModuleManager = true;
    this.showCommodityHOD = true;
    }
    else if (value === 'Above 1500') 

        {
    this.showModuleManager = true;
    this.showCommodityHOD = true;
    this.showPCMHead = true;
  }

 }

 doc:any;
doclist:any=[
    // {docname:'',uploadby:'',uploadon:''}
];
errmsg:any;
showmsg:boolean=false;
showError =false;
uploadby:any;
uploadon:any;

onFileSelect(event:any)
{
    this.doc=event.target.value.split('\\').pop(); 
    this.showError=false;  
}
datePipe = new DatePipe('en-IN');
 uploaddoc(fileInput:HTMLInputElement)
 {
    if(!this.doc)
    {
        this.showError=true;
        return;
    }
    this.doclist.push(
        {
            docName:this.doc,
            uploadby:"amdha",
            uploadon:this.datePipe.transform(new Date(), 'yyyy-MM-dd'),
             
        });

    fileInput.value='';
    //this.doc = null;
}


 // SAVE DATA

 savedata()
 {
    if(this.initionForm.invalid)
    {
        this.initionForm.markAllAsTouched();
        return;
    }
    //this.initionForm.value('');
const formValue=this.initionForm.value;

let params:any;
const datePipe = new DatePipe('en-IN');
params={
       tuple:
        {
            new:
            {
                CH_SBC_TABLE:
                {
                    INITIATION_DATE:datePipe.transform(new Date(), 'yyyy-MM-dd'),
                    SECTOR:formValue.SECTOR,
                    APPROVING_AUTHORITY:formValue.APPROVING_AUTHORITY,
                    PROJECT:formValue.PROJECT,
                    //PART_DESCRIPTION:formValue.PART_DESCRIPTION,
                    PART_DESCRIPTION: formValue.PART_DESCRIPTION === 'Others' ? 
                    formValue.PART_DESCRIPTION_OTHER
                    : formValue.PART_DESCRIPTION,

                    REMARKS:formValue.REMARKS
                }
            }
        }
    }
    this.service.ajax('UpdateChSbcTable',this.namespace,params)
    .then((resp:any)=>
    {
        // alert('added successfully');
        //     this.initionForm.reset();
        if(resp.tuple && resp)
        {
            alert('added successfully');
           // this.initionForm.reset();

            const requestId=resp.tuple.new.CH_SBC_TABLE.REQUEST_ID;

            if(this.doclist.length > 0)
            {
                this.doclist.forEach((doc:any) =>{
                const dparams={
                    tuple:
                    {
                        new:
                         {
                            CH_DOC_TABLE:
                            {
                               // DOC_ID:1,
                                REQUESTID:requestId,
                                DOC_NAME:doc.docName,
                                UPLOAD_BY:doc.uploadby,
                                UPLOAD_ON:doc.uploadon,     
                            } 
                        }
                    }
                };
                
                this.service.ajax('UpdateChDocTable',this.namespace,dparams)
                .then(()=>
                {
                    //this.initionForm.reset();
                    alert('doc added successfully');
                    console.log('doc added successfully');

                   //this.doclist = [];

                })
                .catch((err:any)=>
                    console.error("error in saving doc",err)
            );
        });
        this.doclist = [];
        }
        this.initionForm.reset();
    }

    })
    .catch((err:any)=>
    {
        console.error("error in inserting details");
    });
 }
 
deleteSelectedDocs() {
  this.doclist = this.doclist.filter((d: any) => !d.selected);
}

 selectcheck(event:any)
 {
    const checked=event.target.checked;
    this.doclist=this.doclist.forEach((d:any)=>d.selected=checked);
 }







 
 }


