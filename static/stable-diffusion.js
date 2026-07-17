import {contentFilterText, toBase64, uploadFile, downloadableLink} from "./content-filter.js";
import { hugging_face_key } from "./keys.js";

const submitButton = document.querySelector(".submit-btn"); 
const downloadButton = document.querySelector(".download-btn");
const downloadLink = document.querySelector(".download-link");
const imageFrame = document.querySelector(".image-frame"); 
const entry = document.querySelector(".image-gen-entry");
const displayH1 = document.createElement('h1'); 

export let inputDisplay;

//** query function **********************************
async function query(data, retries = 3) {
    const response = await fetch(
        "https://router.huggingface.co/together/v1/images/generations",
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${hugging_face_key}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                prompt: `${data.inputs}`,
				response_format: "b64_json",
                model: "stabilityai/stable-diffusion-xl-base-1.0",
                max_tokens: 256,
                stream: false
            })
        }
    );

    const result = await response.json();

    if (!response.ok) {
        if (
            retries > 0 &&
            result.error?.message?.includes("busy")
        ) {
            await new Promise(r => setTimeout(r, 2000));
            return query(data, retries - 1);
        }

        throw new Error(result.error?.message || "Unknown error");
    }

	const base64String = result.data[0].b64_json;
	const mimeType = 'image/png'
	const base64DataUri = `data:${mimeType};base64,${base64String}`
    return base64DataUri;
}
//****************************************************

downloadButton.addEventListener('click', () => {
	if(imageFrame.hasChildNodes() == true && downloadableLink != null)
	{
		downloadLink.href = downloadableLink;
		downloadLink.download = "image.png";
	}
})

submitButton.addEventListener('click', () =>{
	if(imageFrame.hasChildNodes() == true){
		imageFrame.removeChild(...imageFrame.children); 
	}
	submitClicked(); 
});

async function submitClicked(){
	const input = entry.value;
	if(input != ""){
		inputDisplay = input;
		let contentValue = await contentFilterText(input);
		
		if(contentValue == 1){
			const img = document.createElement('img'); 
			img.classList.add('image-frame-loading'); 
			img.src = "../../static/asset/image-loading.gif"; 
			imageFrame.appendChild(img); 
			//***********************************
			query({"inputs": input}).then(async (response) => {
				uploadFile(response).then((url) => {
					console.log(url)
					img.classList.remove('image-frame-loading');
					img.classList.add('image-frame-image')
					img.src = url;
					if (url != "../../static/asset/bam.svg"){
						display_input(input)
					}
				})
			})
			//*********************************
			entry.value = "";
			entry.placeholder = "Type something in..."
		}else{
			if(contentValue == 0){
				entry.value = "";
				entry.placeholder = "Please be appropriate!"; 
				inputDisplay = "Please be appropriate!"
			}else{
				entry.value = "";
				entry.placeholder = "There has been an error.";
				inputDisplay = "There has been an error." 
			}
		}
		display_input("");
	}
	
}

export function display_input(input){
	displayH1.textContent = input;
	imageFrame.appendChild(displayH1);
}